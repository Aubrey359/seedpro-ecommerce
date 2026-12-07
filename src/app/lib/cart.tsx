import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { priceFor, type Product } from '../../data/products'
import { useProducts } from '../../lib/productsContext'

export interface CartLine {
  slug: string
  option?: string
  quantity: number
}

export type CartItem = CartLine & { product: Product; price: number; lineTotal: number }

interface CartState {
  lines: CartLine[]
  /** True until the catalogue has loaded and every saved line can be priced. */
  loading: boolean
  open: boolean
  add: (product: Product, option?: string, quantity?: number) => void
  setQuantity: (slug: string, option: string | undefined, quantity: number) => void
  remove: (slug: string, option?: string) => void
  clear: () => void
  setOpen: (open: boolean) => void
  count: number
  subtotal: number
  items: CartItem[]
}

const CartContext = createContext<CartState | null>(null)
const KEY = 'seedpro-cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const { bySlug, loading, source } = useProducts()
  // Restore the saved bag as-is. The catalogue may still be loading from the
  // ERP here, so a line for a product the built-in list does not know must
  // not be dropped yet: the pruning effect below waits for the real list.
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      const parsed: unknown = raw ? JSON.parse(raw) : []
      if (!Array.isArray(parsed)) return []
      return parsed.filter(
        (l): l is CartLine => !!l && typeof l.slug === 'string' && Number.isInteger(l.quantity) && l.quantity > 0,
      )
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)

  // Once the ERP catalogue has loaded, drop lines for products it no longer
  // sells. Never prune against the built-in fallback: during an ERP outage that
  // would wipe products only the ERP knows from the customer's saved bag.
  useEffect(() => {
    if (loading || source !== 'erp') return
    setLines((prev) => {
      const kept = prev.filter((l) => bySlug(l.slug))
      return kept.length === prev.length ? prev : kept
    })
  }, [loading, source, bySlug])

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines))
  }, [lines])

  const same = (a: CartLine, slug: string, option?: string) => a.slug === slug && (a.option ?? '') === (option ?? '')

  const add = useCallback((product: Product, option?: string, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => same(l, product.slug, option))
      if (existing) return prev.map((l) => (l === existing ? { ...l, quantity: l.quantity + quantity } : l))
      return [...prev, { slug: product.slug, option, quantity }]
    })
    setOpen(true)
  }, [])

  const setQuantity = useCallback((slug: string, option: string | undefined, quantity: number) => {
    setLines((prev) => (quantity <= 0 ? prev.filter((l) => !same(l, slug, option)) : prev.map((l) => (same(l, slug, option) ? { ...l, quantity } : l))))
  }, [])

  const remove = useCallback((slug: string, option?: string) => setLines((prev) => prev.filter((l) => !same(l, slug, option))), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartState>(() => {
    const items: CartItem[] = lines
      .map((l) => {
        const product = bySlug(l.slug)
        if (!product) return null
        const price = priceFor(product, l.option)
        return { ...l, product, price, lineTotal: price * l.quantity }
      })
      .filter((x): x is CartItem => x !== null)
    return {
      lines,
      loading,
      open,
      add,
      setQuantity,
      remove,
      clear,
      setOpen,
      items,
      count: items.reduce((n, l) => n + l.quantity, 0),
      subtotal: items.reduce((n, l) => n + l.lineTotal, 0),
    }
  }, [lines, loading, open, add, setQuantity, remove, clear, bySlug])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartState {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart outside CartProvider')
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { categories as staticCategories, categoryLabel, priceFor, hasPriceRange, FREE_SHIPPING_AT, SHIPPING_FEE, type Product, type Category } from '../data/products'
import { fetchProducts, fallbackProducts } from './productCatalog'

interface ProductsState {
  products: Product[]
  loading: boolean
  /** Where the list came from: the ERP, or the built-in copy when the ERP is unreachable. */
  source: 'erp' | 'built-in'
  bySlug: (slug: string) => Product | undefined
}

const ProductsContext = createContext<ProductsState | null>(null)

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(fallbackProducts)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<'erp' | 'built-in'>('built-in')

  useEffect(() => {
    let cancelled = false
    fetchProducts().then((catalog) => {
      if (!cancelled) {
        setProducts(catalog.products)
        setSource(catalog.source)
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [])

  const bySlug = useCallback((slug: string) => products.find((p) => p.slug === slug), [products])

  const value = useMemo<ProductsState>(() => ({ products, loading, source, bySlug }), [products, loading, source, bySlug])

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

export function useProducts(): ProductsState {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts outside ProductsProvider')
  return ctx
}

export { staticCategories as categories, categoryLabel, priceFor, hasPriceRange, FREE_SHIPPING_AT, SHIPPING_FEE }
export type { Product, Category }

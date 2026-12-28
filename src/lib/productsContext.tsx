import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { categories as staticCategories, categoryLabel, priceFor, hasPriceRange, SHIPPING_FEE, type Product, type Category } from '../data/products'
import { localProduct, useLang } from '../i18n'
import { useCounty } from './county'
import { fetchProducts, fallbackProducts } from './productCatalog'

interface ProductsState {
  products: Product[]
  /** True until the first list arrives: show skeletons, not prices. */
  loading: boolean
  /** True while prices for a newly chosen county are on their way. */
  refreshing: boolean
  /** Where the list came from: the ERP, or the built-in copy when the ERP is unreachable. */
  source: 'erp' | 'built-in'
  bySlug: (slug: string) => Product | undefined
}

const ProductsContext = createContext<ProductsState | null>(null)

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Product[]>(fallbackProducts)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [source, setSource] = useState<'erp' | 'built-in'>('built-in')
  const { county } = useCounty()

  // Reload when the county changes: its branch may charge different prices.
  useEffect(() => {
    // `loading` stays false on a reload, so pages keep their content while the new prices arrive.
    let cancelled = false
    setRefreshing(true)
    fetchProducts(county).then((list) => {
      if (!cancelled) {
        setCatalog(list.products)
        setSource(list.source)
        setLoading(false)
        setRefreshing(false)
      }
    })
    return () => { cancelled = true }
  }, [county])

  const { dictionary } = useLang()
  const products = useMemo(() => (dictionary ? catalog.map((p) => localProduct(p, dictionary)) : catalog), [catalog, dictionary])
  const bySlug = useCallback((slug: string) => products.find((p) => p.slug === slug), [products])

  const value = useMemo<ProductsState>(() => ({ products, loading, refreshing: refreshing && !loading, source, bySlug }), [products, loading, refreshing, source, bySlug])

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

export function useProducts(): ProductsState {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts outside ProductsProvider')
  return ctx
}

export { staticCategories as categories, categoryLabel, priceFor, hasPriceRange, SHIPPING_FEE }
export type { Product, Category }

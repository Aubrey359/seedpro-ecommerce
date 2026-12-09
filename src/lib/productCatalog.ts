import { products as fallbackProducts, type Product, type Category } from '../data/products'

export interface ErpVariant { label: string | null; price: number; sku: string }
export interface ErpProduct { slug: string; name: string; category: string; variants: ErpVariant[] }

const RICH_BY_SLUG = new Map(fallbackProducts.map((p) => [p.slug, p]))

function transform(erp: ErpProduct): Product {
  const rich = RICH_BY_SLUG.get(erp.slug)
  const variants = erp.variants.map((v) => ({ label: v.label ?? '', price: v.price }))
  const price = variants.length ? Math.min(...variants.map((v) => v.price)) : 0
  const values = variants.filter((v) => v.label !== '')
  return {
    slug: erp.slug,
    name: erp.name || rich?.name || erp.slug,
    price,
    category: (erp.category as Category) || rich?.category || 'fertilizer',
    image: rich?.image ?? '/images/hero.jpg',
    badge: rich?.badge,
    short: rich?.short ?? '',
    description: rich?.description ?? '',
    details: rich?.details ?? [],
    materials: rich?.materials ?? '',
    options: values.length ? { name: 'Size', values } : undefined,
    featured: rich?.featured,
    gallery: rich?.gallery,
  }
}

export type Catalog = { products: Product[]; source: 'erp' | 'built-in' }

export async function fetchProducts(county?: string | null): Promise<Catalog> {
  try {
    const url = county ? `/api/products?county=${encodeURIComponent(county)}` : '/api/products'
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as ErpProduct[]
    if (!Array.isArray(data) || data.length === 0) throw new Error('empty catalog')
    return { products: data.map(transform), source: 'erp' }
  } catch {
    return { products: fallbackProducts, source: 'built-in' }
  }
}

export { fallbackProducts }

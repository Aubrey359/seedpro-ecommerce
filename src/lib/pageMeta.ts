import { posts as builtInPosts, type Post } from '../data/posts'
import { products as builtInProducts, type Product } from '../data/products'

// The title, description and picture of every page. The server writes them into
// the HTML, for link previews and search engines; the browser keeps the tab
// title in step as the customer moves around.

export const SITE = 'Seed Pro Africa'

export interface PageMeta {
  title: string
  description?: string
  /** A picture for link previews; the banner is used when there is none. */
  image?: { src: string; width?: number; height?: number }
  kind: 'website' | 'article' | 'product'
  /** Private or empty pages that search engines should leave out. */
  noindex?: boolean
}

/** The home page, the same as in index.html. */
export const HOME: PageMeta = {
  title: 'Seed Pro Africa — Fertilizers and animal supplements for Kenyan farms',
  description:
    'Order Seed Pro Africa fertilizers online: DAP, NPK and Siri blends, water-soluble NPK, foliar feeds, soil conditioners and animal supplements. Delivered countrywide from your nearest SeedPro branch. Pay on delivery.',
  kind: 'website',
}

type Sources = { products?: Product[]; posts?: Post[]; t?: (text: string) => string }

/** Products with a picture made by scripts/share-images.mjs. */
const drawn = new Set(builtInProducts.map((p) => p.slug))

export function pageMeta(pathname: string, { products = builtInProducts, posts = builtInPosts, t = (text) => text }: Sources = {}): PageMeta | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  const page = (title: string, description?: string, extra: Partial<PageMeta> = {}): PageMeta => ({ title: `${t(title)} | ${SITE}`, description: description && t(description), kind: 'website', ...extra })
  const [, section, id] = path.split('/')

  if (section === 'product' && id) {
    const product = products.find((p) => p.slug === id)
    if (!product) return null
    return {
      title: `${product.name} | ${SITE}`,
      description: [product.short && `${product.short}.`, product.description].filter(Boolean).join(' ') || undefined,
      image: drawn.has(product.slug) ? { src: `/images/share/${product.slug}.jpg`, width: 1200, height: 630 } : undefined,
      kind: 'product',
    }
  }
  if (section === 'blog' && id) {
    const post = posts.find((p) => p.slug === id)
    return post ? { title: `${post.title} | ${SITE}`, description: post.excerpt, image: { src: post.image }, kind: 'article' } : null
  }
  if (section === 'order') return page('Order received', undefined, { noindex: true })
  switch (path) {
    case '/shop':
      return page('Shop fertilizers and animal supplements', 'Browse the full SeedPro range with prices for your county: field grade fertilizers, water-soluble NPK, foliar feeds, animal supplements, soil conditioners and salts.')
    case '/guide':
      return page('Crop and livestock guide', 'Tell us what you are growing or keeping and see the SeedPro products made for it, from planting to harvest.')
    case '/track':
      return page('Track your order', 'Enter your order number and phone number to see where your SeedPro order is.')
    case '/about':
      return page('About us', 'Seed Pro Africa Ltd makes and supplies fertilizers and animal supplements from Kabati, Muranga County, Kenya.')
    case '/blog':
      return page('Blog', 'Farm tips, product guides and news from Seed Pro Africa.')
    case '/checkout':
      return page('Checkout', undefined, { noindex: true })
    case '/stats':
      return page('Website visitors', undefined, { noindex: true })
    default:
      return null
  }
}

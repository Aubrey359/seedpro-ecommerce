import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { COUNTIES } from '../data/counties'
import { products as builtInProducts } from '../data/products'

// The Worker in front of the storefront. The catalogue is static data shipped
// with the app; this handles the parts a storefront needs a server for.
// Orders are recorded by the SeedPro ERP through ERP_URL (see README).
type Env = {
  ASSETS: Fetcher
  ERP_URL?: string
  // Cloudflare Access service token for the ERP tunnel (docs/erp-tunnel.md).
  // Secrets: set with `wrangler secret put`, never in wrangler.jsonc.
  CF_ACCESS_CLIENT_ID?: string
  CF_ACCESS_CLIENT_SECRET?: string
}

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

// The ERP base URL: the Worker binding in production, process.env when the
// API runs inside the Vite dev server (VITE_WORKER=off).
function erpBase(env: Partial<Env> | undefined): string {
  const raw = env?.ERP_URL ?? (typeof process !== 'undefined' ? process.env?.ERP_URL : '') ?? ''
  return raw.trim().replace(/\/+$/, '')
}

function setting(env: Partial<Env> | undefined, name: 'CF_ACCESS_CLIENT_ID' | 'CF_ACCESS_CLIENT_SECRET'): string {
  return (env?.[name] ?? (typeof process !== 'undefined' ? process.env?.[name] : '') ?? '').trim()
}

// Headers for every ERP request. With the ERP behind Cloudflare Access, the
// service token is what lets the storefront through; without one configured
// (local development straight to the ERP) no extra headers are sent.
function erpHeaders(env: Partial<Env> | undefined, extra: Record<string, string> = {}): Record<string, string> {
  const id = setting(env, 'CF_ACCESS_CLIENT_ID')
  const secret = setting(env, 'CF_ACCESS_CLIENT_SECRET')
  return id && secret ? { ...extra, 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret } : extra
}

// Never follow redirects from the ERP: Access answers a missing or wrong
// service token with a redirect to its login page, and following it would
// both hide the real problem and carry the token headers to another host.
function erpFetch(env: Partial<Env> | undefined, path: string, init: RequestInit & { timeout: number }): Promise<Response> {
  const { timeout, headers, ...rest } = init
  return fetch(`${erpBase(env)}${path}`, {
    ...rest,
    headers: erpHeaders(env, (headers as Record<string, string>) ?? {}),
    redirect: 'manual',
    signal: AbortSignal.timeout(timeout),
  }).then((response) => {
    if (response.status >= 300 && response.status < 400) {
      console.error('ERP request was redirected, most likely to the Cloudflare Access login: check the service token and the Service Auth policy', path, response.status)
    } else if (response.status === 401 || response.status === 403) {
      console.error('ERP refused the storefront: check the Cloudflare Access service token', path, response.status)
    }
    return response
  })
}

async function erpProducts(env: Partial<Env> | undefined): Promise<unknown[]> {
  const erpUrl = erpBase(env)
  if (!erpUrl) return []
  try {
    const upstream = await erpFetch(env, '/api/public/products', { timeout: 8000 })
    if (!upstream.ok) return []
    const data = await upstream.json().catch(() => null)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

app.get('/api/health', (c) =>
  c.json({ ok: true, erp: Boolean(erpBase(c.env)), erpAccessToken: Boolean(setting(c.env, 'CF_ACCESS_CLIENT_ID') && setting(c.env, 'CF_ACCESS_CLIENT_SECRET')) }),
)

app.get('/api/products', async (c) => c.json(await erpProducts(c.env)))

type OrderItem = { id: string; option?: string; quantity: number }

// Saves the order in the ERP (source = 'website') and returns its order number.
app.post('/api/orders', async (c) => {
  const order = await c.req
    .json<{ email?: unknown; name?: unknown; phone?: unknown; notes?: unknown; delivery?: unknown; items?: unknown }>()
    .catch(() => null)
  if (typeof order?.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (order.name !== undefined && (typeof order.name !== 'string' || order.name.length > 120)) return c.json({ error: 'Enter a name under 120 characters.' }, 400)
  if (order.phone !== undefined && (typeof order.phone !== 'string' || order.phone.length > 40)) return c.json({ error: 'Enter a phone number under 40 characters.' }, 400)
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 100) return c.json({ error: 'Add between 1 and 100 items to your bag.' }, 400)
  const delivery = order.delivery as { county?: unknown; town?: unknown; landmark?: unknown } | null | undefined
  if (!delivery || typeof delivery !== 'object') return c.json({ error: 'Enter where we should deliver.' }, 400)
  if (typeof delivery.county !== 'string' || !(COUNTIES as readonly string[]).includes(delivery.county)) return c.json({ error: 'Choose your county.' }, 400)
  if (typeof delivery.town !== 'string' || !delivery.town.trim() || delivery.town.length > 80) return c.json({ error: 'Enter your town or area (under 80 characters).' }, 400)
  if (typeof delivery.landmark !== 'string' || !delivery.landmark.trim() || delivery.landmark.length > 160) return c.json({ error: 'Enter a landmark or drop-off point (under 160 characters).' }, 400)
  if (order.notes !== undefined && (typeof order.notes !== 'string' || order.notes.length > 500)) return c.json({ error: 'Keep your notes under 500 characters.' }, 400)
  const items = order.items as OrderItem[]
  if (items.some((item) => !item || typeof item.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) return c.json({ error: 'Check the items in your bag.' }, 400)
  if (items.some((item) => item.option !== undefined && (typeof item.option !== 'string' || item.option.length > 80))) return c.json({ error: 'Check the items in your bag.' }, 400)

  const erpUrl = erpBase(c.env)
  if (!erpUrl) return c.json({ error: 'Ordering is not connected yet. The storefront has no ERP_URL configured.' }, 503)

  let upstream: Response
  try {
    upstream = await erpFetch(c.env, '/api/public/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: order.email,
        customer: {
          name: typeof order.name === 'string' ? order.name : undefined,
          phone: typeof order.phone === 'string' ? order.phone : undefined,
          // The ERP stores this on the customer record (max 240 characters),
          // but only when the customer has no address yet; the notes below
          // carry this order's address every time.
          address: `${delivery.landmark.trim()}, ${delivery.town.trim()}, ${delivery.county} County`.slice(0, 240),
        },
        // The ERP intake takes free-text notes, so the delivery address travels
        // there, first, where the sales desk sees it with the order.
        notes: [
          `Delivery: ${delivery.town.trim()}, ${delivery.county} County`,
          `Landmark: ${delivery.landmark.trim()}`,
          typeof order.notes === 'string' && order.notes.trim() ? `Customer notes: ${order.notes.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        items: items.map((item) => ({ id: item.id, option: item.option, quantity: item.quantity })),
      }),
      timeout: 10_000,
    })
  } catch (err) {
    console.error('ERP order intake unreachable', err)
    return c.json({ error: 'We could not reach the order desk. Please try again, or call us to place the order.' }, 502)
  }

  const result = (await upstream.json().catch(() => null)) as
    | { order_number?: string; subtotal?: number; shipping?: number; total?: number; error?: string }
    | null
  if (!upstream.ok || !result?.order_number) {
    // The ERP's own messages are written for staff (for example "re-import the
    // catalogue"), so log them and show the customer a plain explanation.
    console.error('ERP rejected website order', upstream.status, result)
    if (upstream.status === 409) {
      return c.json({ error: 'One of the items in your bag is no longer sold online. Remove it, or call us on +254 719 332 102 to order it.' }, 409)
    }
    if (upstream.status >= 500 || upstream.status < 400) {
      return c.json({ error: 'The order desk is unavailable right now. Please try again shortly, or call us on +254 719 332 102.' }, 502)
    }
    return c.json({ error: 'The order desk could not take that order. Please call us on +254 719 332 102 and we will place it for you.' }, 400)
  }

  return c.json({ reference: result.order_number, subtotal: result.subtotal, shipping: result.shipping, total: result.total }, 201)
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

// robots.txt and sitemap.xml are built per request so they carry whatever
// domain the site is served from, without hard-coding it.
app.get('/robots.txt', (c) => {
  const origin = new URL(c.req.url).origin
  return c.text(`User-agent: *\nDisallow: /checkout\nDisallow: /order/\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`)
})

app.get('/sitemap.xml', async (c) => {
  const origin = new URL(c.req.url).origin
  const fromErp = (await erpProducts(c.env))
    .map((p) => (p && typeof (p as { slug?: unknown }).slug === 'string' ? (p as { slug: string }).slug : null))
    .filter((slug): slug is string => Boolean(slug))
  const slugs = fromErp.length ? fromErp : builtInProducts.map((p) => p.slug)
  const paths = ['/', '/shop', '/about', ...slugs.map((slug) => `/product/${encodeURIComponent(slug)}`)]
  const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join('\n') +
    '\n</urlset>\n'
  return c.body(body, 200, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' })
})

// Social previews and the canonical link need absolute URLs, which index.html cannot know ahead of
// time. Rewrite them on the way out to match the domain the page is served on.
app.all('*', async (c) => {
  const response = await c.env.ASSETS.fetch(c.req.raw)
  if (typeof HTMLRewriter === 'undefined' || !response.headers.get('content-type')?.includes('text/html')) return response
  const url = new URL(c.req.url)
  return new HTMLRewriter()
    .on('meta[property="og:url"]', {
      element: (el) => {
        el.setAttribute('content', url.origin + url.pathname)
      },
    })
    .on('head', {
      element: (el) => {
        el.append(`<link rel="canonical" href="${(url.origin + url.pathname).replace(/"/g, '%22')}" />`, { html: true })
      },
    })
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element: (el) => {
        const value = el.getAttribute('content')
        if (value?.startsWith('/')) el.setAttribute('content', url.origin + value)
      },
    })
    .transform(response)
})

export default app
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { COUNTIES } from '../data/counties'
import { products as builtInProducts } from '../data/products'
import {
  supabaseBranches,
  supabaseCatalog,
  supabasePaymentOptions,
  supabasePaymentStatus,
  supabasePlaceOrder,
  supabaseRequestPayment,
  type SupabaseConfig,
} from './supabase'

// The server in front of the storefront (Cloudflare Worker or Bun on Railway).
// The catalogue ships with the app as a fallback; prices and orders come from
// the SeedPro ERP. Two ERPs are supported:
// - SUPABASE_URL + SUPABASE_KEY: the Supabase-backed ERP (live; see
//   src/worker/supabase.ts). Takes precedence when set.
// - ERP_URL: the self-hosted seedpro-system server (/api/public/*).
export type Env = {
  ASSETS: Fetcher
  SUPABASE_URL?: string
  // The project's publishable (or legacy anon) key: public by design.
  SUPABASE_KEY?: string
  ERP_URL?: string
  // Cloudflare Access service token for the ERP tunnel (docs/erp-tunnel.md).
  // Secrets: set with `wrangler secret put`, never in wrangler.jsonc.
  CF_ACCESS_CLIENT_ID?: string
  CF_ACCESS_CLIENT_SECRET?: string
  // Shared secret the ERP checks on /api/public/* when it is hosted on Render
  // (deploy/render.md). Sent as X-Storefront-Key.
  STOREFRONT_KEY?: string
}

export const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

// The ERP base URL: the Worker binding in production, process.env when the
// API runs inside the Vite dev server (VITE_WORKER=off).
function erpBase(env: Partial<Env> | undefined): string {
  const raw = (env?.ERP_URL ?? (typeof process !== 'undefined' ? process.env?.ERP_URL : '') ?? '').trim().replace(/\/+$/, '')
  // Render's private network hands over a bare "host:port".
  return raw && !/^https?:\/\//i.test(raw) ? `http://${raw}` : raw
}

function setting(env: Partial<Env> | undefined, name: 'CF_ACCESS_CLIENT_ID' | 'CF_ACCESS_CLIENT_SECRET' | 'STOREFRONT_KEY'): string {
  return (env?.[name] ?? (typeof process !== 'undefined' ? process.env?.[name] : '') ?? '').trim()
}

// Headers for every ERP request. Behind Cloudflare Access, the service token
// lets the storefront through; on Render, the shared storefront key does.
// With neither configured (local development) no extra headers are sent.
function erpHeaders(env: Partial<Env> | undefined, extra: Record<string, string> = {}): Record<string, string> {
  const headers = { ...extra }
  const id = setting(env, 'CF_ACCESS_CLIENT_ID')
  const secret = setting(env, 'CF_ACCESS_CLIENT_SECRET')
  if (id && secret) Object.assign(headers, { 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret })
  const key = setting(env, 'STOREFRONT_KEY')
  if (key) headers['X-Storefront-Key'] = key
  return headers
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
      console.error('ERP refused the storefront: check STOREFRONT_KEY (Render) or the Cloudflare Access service token', path, response.status)
    }
    return response
  })
}

function envValue(env: Partial<Env> | undefined, name: 'SUPABASE_URL' | 'SUPABASE_KEY'): string {
  return (env?.[name] ?? (typeof process !== 'undefined' ? process.env?.[name] : '') ?? '').trim()
}

function supabase(env: Partial<Env> | undefined): SupabaseConfig | null {
  const url = envValue(env, 'SUPABASE_URL').replace(/\/+$/, '')
  const key = envValue(env, 'SUPABASE_KEY')
  return url && key ? { url, key } : null
}

async function erpProducts(env: Partial<Env> | undefined, county?: string): Promise<unknown[]> {
  const sb = supabase(env)
  if (sb) return supabaseCatalog(sb, county)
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
  c.json({ ok: true, erp: Boolean(supabase(c.env) || erpBase(c.env)), erpKind: supabase(c.env) ? 'supabase' : erpBase(c.env) ? 'seedpro-system' : null, erpAccessToken: Boolean(setting(c.env, 'CF_ACCESS_CLIENT_ID') && setting(c.env, 'CF_ACCESS_CLIENT_SECRET')) }),
)

// Prices can differ by branch; ?county= picks the branch that serves that county.
// Which branch serves each county, for the first-visit "Where are you?" prompt.
app.get('/api/branches', async (c) => {
  const sb = supabase(c.env)
  const map = sb ? await supabaseBranches(sb) : null
  if (!map) return c.json({ error: 'Branches are unavailable.' }, 503)
  return c.json(map, 200, { 'cache-control': 'public, max-age=300' })
})

// Paying for a website order with M-Pesa, after checkout. The ERP sends the
// PIN prompt for the order's own total to the phone on the order; the browser
// never chooses the amount. Sandbox (test) set-ups are only offered on request.
app.get('/api/payments', async (c) => {
  const sb = supabase(c.env)
  const options = sb ? await supabasePaymentOptions(sb) : { mpesa: false, bank: false, sandbox: true }
  return c.json(options, 200, { 'cache-control': 'public, max-age=60' })
})

const ORDER_NO = /^[A-Za-z0-9-]{1,30}$/
const okPhone = (phone: unknown): phone is string => typeof phone === 'string' && phone.length <= 20 && phone.replace(/\D/g, '').length >= 9

app.post('/api/orders/:ref/pay', async (c) => {
  const ref = c.req.param('ref')
  const body = await c.req.json<{ phone?: unknown }>().catch(() => null)
  if (!ORDER_NO.test(ref)) return c.json({ error: 'Order not found.' }, 404)
  if (!okPhone(body?.phone)) return c.json({ error: 'Enter your M-Pesa number, e.g. 0712 345 678.' }, 400)
  const sb = supabase(c.env)
  if (!sb) return c.json({ error: "Paying online isn't available right now. You can pay on delivery." }, 503)
  const out = await supabaseRequestPayment(sb, ref, body.phone)
  return c.json(out.body, out.status as 202)
})

app.get('/api/orders/:ref/payment', async (c) => {
  const ref = c.req.param('ref')
  const phone = c.req.query('phone')
  if (!ORDER_NO.test(ref) || !okPhone(phone)) return c.json({ error: 'Order not found.' }, 404)
  const sb = supabase(c.env)
  if (!sb) return c.json({ error: "Paying online isn't available right now." }, 503)
  const out = await supabasePaymentStatus(sb, ref, phone)
  return c.json(out.body, out.status as 200, { 'cache-control': 'no-store' })
})

app.get('/api/products', async (c) => {
  const county = c.req.query('county')
  const known = county && (COUNTIES as readonly string[]).includes(county) ? county : undefined
  return c.json(await erpProducts(c.env, known))
})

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

  const sb = supabase(c.env)
  if (sb) {
    // The Supabase ERP requires a name and a phone number it can call.
    if (typeof order.name !== 'string' || !order.name.trim()) return c.json({ error: 'Enter your name.' }, 400)
    if (typeof order.phone !== 'string' || order.phone.replace(/[^0-9]/g, '').length < 9) return c.json({ error: 'Enter a valid phone number, e.g. 0712 345 678.' }, 400)
    const placed = await supabasePlaceOrder(sb, {
      name: order.name.trim(),
      phone: order.phone.trim(),
      email: order.email.trim(),
      county: delivery.county,
      address: `${delivery.landmark.trim()}, ${delivery.town.trim()}, ${delivery.county} County`,
      notes: [
        `Delivery: ${delivery.town.trim()}, ${delivery.county} County`,
        `Landmark: ${delivery.landmark.trim()}`,
        typeof order.notes === 'string' && order.notes.trim() ? `Customer notes: ${order.notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      items,
    })
    if (!placed.ok) return c.json({ error: placed.error }, placed.status as 400 | 409 | 502)
    return c.json({ reference: placed.reference, total: placed.total, branch: placed.branch }, 201)
  }

  const erpUrl = erpBase(c.env)
  if (!erpUrl) return c.json({ error: 'Ordering is not connected yet. The storefront has no ERP configured.' }, 503)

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
    // 401/403 mean the storefront's own credentials are wrong: our fault, not the order's.
    if (upstream.status >= 500 || upstream.status < 400 || upstream.status === 401 || upstream.status === 403) {
      return c.json({ error: 'The order desk is unavailable right now. Please try again shortly, or call us on +254 719 332 102.' }, 502)
    }
    return c.json({ error: 'The order desk could not take that order. Please call us on +254 719 332 102 and we will place it for you.' }, 400)
  }

  return c.json({ reference: result.order_number, subtotal: result.subtotal, shipping: result.shipping, total: result.total }, 201)
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

/** The origin visitors use. Behind a proxy that ends TLS (Render), the request
 * itself arrives over http, so trust the forwarded protocol when present. */
export function publicOrigin(req: Request): string {
  const url = new URL(req.url)
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
  if (proto === 'https' || proto === 'http') url.protocol = `${proto}:`
  return url.origin
}

/** Social previews and the canonical link need absolute URLs, which
 * index.html cannot know ahead of time: fill them in for the page served. */
export function absolutizeHtml(html: string, req: Request): string {
  const origin = publicOrigin(req)
  const page = origin + new URL(req.url).pathname
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return html
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${attr(page)}$2`)
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(\/[^"]*)(")/g, (_m, a, path, b) => `${a}${attr(origin + path)}${b}`)
    .replace('</head>', `  <link rel="canonical" href="${attr(page)}" />\n  </head>`)
}

// robots.txt and sitemap.xml are built per request so they carry whatever
// domain the site is served from, without hard-coding it.
app.get('/robots.txt', (c) => {
  const origin = publicOrigin(c.req.raw)
  return c.text(`User-agent: *\nDisallow: /checkout\nDisallow: /order/\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`)
})

app.get('/sitemap.xml', async (c) => {
  const origin = publicOrigin(c.req.raw)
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

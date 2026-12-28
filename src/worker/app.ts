import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { COUNTIES } from '../data/counties'
import { posts } from '../data/posts'
import { products as builtInProducts } from '../data/products'
import { pageMeta, SITE, type PageMeta } from '../lib/pageMeta'
import {
  supabaseBranches,
  supabaseCatalog,
  supabaseOrderStatus,
  supabasePlaceOrder,
  supabaseRecordVisit,
  supabaseSignIn,
  supabaseVisitReport,
  type CatalogProduct,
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

// Per-visitor limits on the requests that create something in the ERP or send
// an M-Pesa prompt, so a script cannot flood the order desk. Counted in memory
// per server instance, which is enough for one Railway service. Requests with
// no client address (local tests) are not limited.
const hits = new Map<string, { count: number; resetAt: number }>()
function clientIp(c: { req: { header: (name: string) => string | undefined } }): string | undefined {
  const forwarded = c.req.header('x-forwarded-for')?.split(',').map((part) => part.trim()).filter(Boolean)
  // The last X-Forwarded-For entry is the one our host's proxy added; earlier ones come from the client.
  return c.req.header('cf-connecting-ip') ?? c.req.header('x-real-ip') ?? forwarded?.at(-1)
}
function rateLimit(name: string, limit: number, windowMs: number) {
  return async (c: Parameters<Parameters<typeof app.use>[1]>[0], next: () => Promise<void>) => {
    const ip = clientIp(c)
    if (!ip) return next()
    const now = Date.now()
    if (hits.size > 10_000) for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key)
    const key = `${name}:${ip}`
    const entry = hits.get(key)
    if (!entry || entry.resetAt <= now) hits.set(key, { count: 1, resetAt: now + windowMs })
    else if (++entry.count > limit) {
      c.header('retry-after', String(Math.ceil((entry.resetAt - now) / 1000)))
      return c.json({ error: 'Too many attempts. Please wait a few minutes, or call us on +254 719 332 102.' }, 429)
    }
    return next()
  }
}
app.post('/api/orders', rateLimit('order', 8, 10 * 60_000))
app.post('/api/orders/:reference/pay', rateLimit('pay', 6, 10 * 60_000))
app.post('/api/track', rateLimit('track', 20, 10 * 60_000))
app.post('/api/stats/login', rateLimit('login', 8, 10 * 60_000))
// High, because one mobile network address can stand for many customers.
app.post('/api/visit', rateLimit('visit', 900, 10 * 60_000))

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
  if (!order || typeof order !== 'object') return c.json({ error: 'Send the order as JSON.' }, 400)
  // Email is optional: many customers only have a phone. When given, it must look like one.
  if (typeof order.email === 'string' && !order.email.trim()) order.email = undefined
  if (order.email !== undefined && (typeof order.email !== 'string' || order.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email.trim()))) {
    return c.json({ error: 'Enter a valid email address, or leave it empty.' }, 400)
  }
  const email = typeof order.email === 'string' ? order.email.trim() : undefined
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
      email,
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
        email,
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

// M-Pesa payment prompts (STK push) for orders already placed. The ERP's
// storefront-api edge function sends them and always charges the order's own
// total; the browser only says which phone and which till (M-Pesa or bank).
// With the Supabase ERP the function lives at <SUPABASE_URL>/functions/v1/storefront-api;
// otherwise ERP_URL is used (set it to that function URL to reach the same routes).
function paymentsBase(env: Partial<Env> | undefined): string {
  const sb = supabase(env)
  return sb ? `${sb.url}/functions/v1/storefront-api` : erpBase(env)
}

function paymentsFetch(env: Partial<Env> | undefined, path: string, init: RequestInit = {}): Promise<Response> {
  const { headers, ...rest } = init
  return fetch(`${paymentsBase(env)}${path}`, {
    ...rest,
    headers: erpHeaders(env, (headers as Record<string, string>) ?? {}),
    redirect: 'manual',
    signal: AbortSignal.timeout(20_000),
  })
}

const NOT_SET_UP = { mpesa: false, bank: false, sandbox: false }
const ORDER_REF = /^[A-Za-z0-9-]{1,30}$/
const NO_STORE = { 'cache-control': 'no-store' }

/** "web 12", "12" and "WEB-000012" are all WEB-000012, the way the ERP writes it. */
export function orderReference(input: unknown): string | null {
  const text = typeof input === 'string' ? input.trim().toUpperCase().slice(0, 40) : ''
  const web = text.match(/^(?:WEB)?[\s#-]*(\d{1,9})$/)
  if (web) return `WEB-${web[1].padStart(6, '0')}`
  return ORDER_REF.test(text) ? text : null
}

/** The ERP keeps a phone number the way it was typed at checkout, so look for each way of writing it. */
export function phoneForms(phone: string): string[] {
  const digits = phone.replace(/[^0-9]/g, '')
  const typed = phone.replace(/[^0-9+]/g, '').slice(0, 20)
  const kenyan = digits.match(/^(?:254|0)?([17]\d{8})$/)?.[1] ?? digits.match(/^2540([17]\d{8})$/)?.[1]
  return [...new Set([typed, ...(kenyan ? [`0${kenyan}`, `+254${kenyan}`, `254${kenyan}`, kenyan] : [])])]
}

function validPhone(phone: unknown): phone is string {
  return typeof phone === 'string' && phone.length <= 40 && phone.replace(/[^0-9]/g, '').length >= 9
}

// Which payment buttons to show. Anything other than a clear answer from the
// ERP hides them: the order can always be paid on delivery.
app.get('/api/payments', async (c) => {
  if (!paymentsBase(c.env)) return c.json(NOT_SET_UP)
  try {
    const upstream = await paymentsFetch(c.env, '/api/public/payments')
    const body = (await upstream.json().catch(() => null)) as { mpesa?: unknown; bank?: unknown; sandbox?: unknown } | null
    if (!upstream.ok || !body) return c.json(NOT_SET_UP)
    return c.json({ mpesa: body.mpesa === true, bank: body.bank === true, sandbox: body.sandbox === true }, 200, { 'cache-control': 'public, max-age=60' })
  } catch {
    return c.json(NOT_SET_UP)
  }
})

app.post('/api/orders/:reference/pay', async (c) => {
  const reference = c.req.param('reference')
  if (!ORDER_REF.test(reference)) return c.json({ error: 'Order not found.' }, 404)
  const body = await c.req.json<{ phone?: unknown; target?: unknown }>().catch(() => null)
  if (!validPhone(body?.phone)) return c.json({ error: 'Enter the M-Pesa phone number, e.g. 0712 345 678.' }, 400)
  const target = body?.target === 'bank' ? 'bank' : 'mpesa'
  if (!paymentsBase(c.env)) return c.json({ error: 'M-Pesa payments are not set up. You can pay on delivery.' }, 503)

  let upstream: Response
  try {
    upstream = await paymentsFetch(c.env, `/api/public/orders/${encodeURIComponent(reference)}/pay`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: body!.phone, target }),
    })
  } catch (err) {
    console.error('M-Pesa prompt: ERP unreachable', err)
    return c.json({ error: 'We could not reach M-Pesa just now. Please try again, or pay on delivery.' }, 502, NO_STORE)
  }
  const result = (await upstream.json().catch(() => null)) as { payment_id?: unknown; status?: unknown; error?: unknown } | null
  if (upstream.ok && result?.status === 'sent') return c.json({ status: 'sent' }, 202, NO_STORE)
  console.error('M-Pesa prompt refused', upstream.status, result)
  // 404 (wrong phone), 409 (paid, closed or too old) and 429 (too many prompts)
  // carry messages written for customers; anything else gets plain words.
  if ([404, 409, 429].includes(upstream.status) && typeof result?.error === 'string') {
    return c.json({ error: result.error }, upstream.status as 404 | 409 | 429, NO_STORE)
  }
  if (upstream.status === 400) return c.json({ error: 'M-Pesa could not send the prompt. Check the number and try again, or pay on delivery.' }, 400, NO_STORE)
  return c.json({ error: 'M-Pesa payments are unavailable right now. Please try again shortly, or pay on delivery.' }, 502, NO_STORE)
})

app.get('/api/orders/:reference/payment', async (c) => {
  const reference = c.req.param('reference')
  const phone = c.req.query('phone')
  if (!ORDER_REF.test(reference) || !validPhone(phone)) return c.json({ error: 'Order not found.' }, 404, NO_STORE)
  if (!paymentsBase(c.env)) return c.json({ status: 'none' }, 200, NO_STORE)
  try {
    const upstream = await paymentsFetch(c.env, `/api/public/orders/${encodeURIComponent(reference)}/payment?phone=${encodeURIComponent(phone)}`)
    const result = (await upstream.json().catch(() => null)) as { status?: unknown; receipt?: unknown; message?: unknown; error?: unknown } | null
    if (upstream.status === 404) return c.json({ error: typeof result?.error === 'string' ? result.error : 'Order not found.' }, 404, NO_STORE)
    const status = typeof result?.status === 'string' && ['sent', 'paid', 'failed', 'cancelled', 'none'].includes(result.status) ? result.status : null
    if (!upstream.ok || !status) return c.json({ error: 'Could not check the payment just now.' }, 502, NO_STORE)
    return c.json(
      {
        status,
        receipt: typeof result?.receipt === 'string' ? result.receipt : undefined,
        message: typeof result?.message === 'string' ? result.message : undefined,
      },
      200,
      NO_STORE,
    )
  } catch {
    return c.json({ error: 'Could not check the payment just now.' }, 502, NO_STORE)
  }
})

// Where an order has got to. The order number and the phone number on the order
// must both match, and nothing about the customer is sent back.
app.post('/api/track', async (c) => {
  const body = await c.req.json<{ reference?: unknown; phone?: unknown }>().catch(() => null)
  const reference = orderReference(body?.reference)
  if (!reference) return c.json({ error: 'Enter your order number, e.g. WEB-000012.' }, 400, NO_STORE)
  if (!validPhone(body?.phone)) return c.json({ error: 'Enter the phone number you ordered with, e.g. 0712 345 678.' }, 400, NO_STORE)
  const sb = supabase(c.env)
  if (!sb) return c.json({ error: 'Order tracking is unavailable right now. Please call us on +254 719 332 102.' }, 503, NO_STORE)
  const found = await supabaseOrderStatus(sb, reference, phoneForms(body!.phone as string))
  if (found === 'unavailable') return c.json({ error: 'Order tracking is unavailable right now. Please call us on +254 719 332 102.' }, 502, NO_STORE)
  if (!found) return c.json({ error: 'We could not find that order. Check the order number, and use the phone number you ordered with.' }, 404, NO_STORE)
  return c.json(found, 200, NO_STORE)
})

// Counts visits without cookies or anything that identifies a person: only how
// many times each page was opened and each button used, per day.
const PAGE = /^\/(?:$|(?:shop|guide|track|about|blog|checkout|order)$|(?:product|blog)\/[a-z0-9-]{1,60}$)/
const ROBOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|headless|lighthouse/i
app.post('/api/visit', async (c) => {
  const body = await c.req.json<{ kind?: unknown; key?: unknown; first?: unknown }>().catch(() => null)
  const { kind, key } = body ?? {}
  const ok = typeof key === 'string' && (kind === 'view' ? PAGE.test(key) : (kind === 'bag' || kind === 'whatsapp') && /^[a-z0-9-]{1,60}$/.test(key))
  const sb = supabase(c.env)
  if (ok && sb && !ROBOT.test(c.req.header('user-agent') ?? '')) await supabaseRecordVisit(sb, kind as string, key as string, body?.first === true)
  return c.body(null, 204)
})

// The visitor numbers page (/stats): staff sign in with their ERP account, and
// the ERP itself decides who may read the report.
app.post('/api/stats/login', async (c) => {
  const body = await c.req.json<{ email?: unknown; password?: unknown }>().catch(() => null)
  if (typeof body?.email !== 'string' || typeof body.password !== 'string' || !body.email || !body.password || body.password.length > 200) {
    return c.json({ error: 'Enter your ERP email and password.' }, 400, NO_STORE)
  }
  const sb = supabase(c.env)
  if (!sb) return c.json({ error: 'The ERP is not connected.' }, 503, NO_STORE)
  const signedIn = await supabaseSignIn(sb, body.email.trim(), body.password)
  return signedIn.ok ? c.json({ token: signedIn.token }, 200, NO_STORE) : c.json({ error: signedIn.error }, signedIn.status, NO_STORE)
})

app.get('/api/stats', async (c) => {
  const token = c.req.header('authorization')?.replace(/^Bearer /, '')
  const days = Number(c.req.query('days'))
  const sb = supabase(c.env)
  if (!token || !sb) return c.json({ error: 'Please sign in.' }, 401, NO_STORE)
  const report = await supabaseVisitReport(sb, token, [7, 30, 90].includes(days) ? days : 7)
  return report.ok ? c.json(report.data as Record<string, unknown>, 200, NO_STORE) : c.json({ error: report.error }, report.status, NO_STORE)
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

// The standard prices, kept in memory for the page data search engines read. A
// page never waits for the ERP: the first visitor after a restart gets the page
// without prices in that data.
let offers: { bySlug: Map<string, CatalogProduct>; at: number } | null = null
let loadingOffers = false
function knownOffers(env: Partial<Env> | undefined): Map<string, CatalogProduct> | undefined {
  if (!loadingOffers && (!offers || Date.now() - offers.at > 10 * 60_000)) {
    loadingOffers = true
    void erpProducts(env)
      .then((list) => {
        if (list.length) offers = { bySlug: new Map((list as CatalogProduct[]).map((p) => [p.slug, p])), at: Date.now() }
      })
      .catch(() => undefined)
      .finally(() => {
        loadingOffers = false
      })
  }
  return offers?.bySlug
}

/** The HTML for the page asked for: its own title, description and picture for
 * link previews and search engines, with the absolute URLs they need, which
 * index.html cannot know ahead of time. */
export function absolutizeHtml(html: string, req: Request, env?: Partial<Env>): string {
  const origin = publicOrigin(req)
  const path = new URL(req.url).pathname
  const page = origin + path
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const sold = path.startsWith('/product/') ? knownOffers(env)?.get(path.split('/')[2]) : undefined
  // A product only the ERP knows has a name but no description or picture yet.
  const meta: PageMeta | null = pageMeta(path) ?? (sold ? { title: `${sold.name} | ${SITE}`, kind: 'product' } : null)
  const image = meta?.image
  const head = [`<link rel="canonical" href="${attr(page)}" />`]
  const set = (name: string, value: string) => {
    html = html.replace(new RegExp(`(<meta (?:property|name)="${name}" content=")[^"]*(")`), (_m, a: string, b: string) => a + attr(value) + b)
  }

  set('og:url', page)
  if (meta) {
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${attr(meta.title)}</title>`)
    set('og:title', meta.title.replace(` | ${SITE}`, ''))
    if (meta.kind !== 'website') set('og:type', meta.kind)
    if (meta.description) {
      set('description', meta.description)
      set('og:description', meta.description)
    }
    if (image) {
      set('og:image', image.src)
      set('twitter:image', image.src)
      if (image.width && image.height) head.push(`<meta property="og:image:width" content="${image.width}" />`, `<meta property="og:image:height" content="${image.height}" />`)
    }
    if (meta.noindex) head.push('<meta name="robots" content="noindex" />')
  }
  html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(\/[^"]*)(")/g, (_m, a: string, src: string, b: string) => a + attr(origin + src) + b)

  let data: Record<string, unknown> | null = null
  if (path === '/') {
    data = { '@type': 'Organization', name: 'Seed Pro Africa Ltd', url: origin, logo: `${origin}/images/seedpro-banner.jpg`, telephone: '+254719332102', email: 'info@seedpro.co.ke' }
  } else if (meta?.kind === 'product') {
    const prices = sold?.variants.map((v) => v.price).filter((price) => price > 0)
    data = {
      '@type': 'Product',
      name: meta.title.replace(` | ${SITE}`, ''),
      description: meta.description,
      image: image && origin + image.src,
      brand: { '@type': 'Brand', name: 'SeedPro' },
      offers: prices?.length ? { '@type': 'AggregateOffer', priceCurrency: 'KES', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, url: page } : undefined,
    }
  }
  if (data) head.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`)
  return html.replace('</head>', () => `  ${head.join('\n    ')}\n  </head>`)
}

// robots.txt and sitemap.xml are built per request so they carry whatever
// domain the site is served from, without hard-coding it.
app.get('/robots.txt', (c) => {
  const origin = publicOrigin(c.req.raw)
  return c.text(`User-agent: *\nDisallow: /checkout\nDisallow: /order/\nDisallow: /stats\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`)
})

app.get('/sitemap.xml', async (c) => {
  const origin = publicOrigin(c.req.raw)
  const fromErp = (await erpProducts(c.env))
    .map((p) => (p && typeof (p as { slug?: unknown }).slug === 'string' ? (p as { slug: string }).slug : null))
    .filter((slug): slug is string => Boolean(slug))
  const slugs = fromErp.length ? fromErp : builtInProducts.map((p) => p.slug)
  const paths = ['/', '/shop', '/guide', '/track', '/about', '/blog', ...posts.map((post) => `/blog/${post.slug}`), ...slugs.map((slug) => `/product/${encodeURIComponent(slug)}`)]
  const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join('\n') +
    '\n</urlset>\n'
  return c.body(body, 200, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' })
})

import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

// The Worker in front of the storefront. The catalogue is static data shipped
// with the app; this handles the parts a storefront needs a server for.
// Orders are recorded by the SeedPro ERP through ERP_URL (see README).
type Env = { ASSETS: Fetcher; ERP_URL?: string }

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

app.get('/api/health', (c) => c.json({ ok: true, erp: Boolean(((c.env as any)?.ERP_URL ?? (typeof process !== 'undefined' ? process.env?.ERP_URL : '') ?? '').trim()) }))

app.get('/api/products', async (c) => {
  const erpUrl = ((c.env as any)?.ERP_URL ?? (typeof process !== 'undefined' ? process.env?.ERP_URL : '') ?? '').trim().replace(/\/+$/, '')
  if (!erpUrl) return c.json([])
  try {
    const upstream = await fetch(`${erpUrl}/api/public/products`, { signal: AbortSignal.timeout(8000) })
    if (!upstream.ok) return c.json([])
    const data = await upstream.json().catch(() => null)
    if (!Array.isArray(data)) return c.json([])
    return c.json(data)
  } catch {
    return c.json([])
  }
})

type OrderItem = { id: string; option?: string; quantity: number }

// Saves the order in the ERP (source = 'website') and returns its order number.
app.post('/api/orders', async (c) => {
  const order = await c.req
    .json<{ email?: unknown; name?: unknown; phone?: unknown; notes?: unknown; items?: unknown }>()
    .catch(() => null)
  if (typeof order?.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (order.name !== undefined && (typeof order.name !== 'string' || order.name.length > 120)) return c.json({ error: 'Enter a name under 120 characters.' }, 400)
  if (order.phone !== undefined && (typeof order.phone !== 'string' || order.phone.length > 40)) return c.json({ error: 'Enter a phone number under 40 characters.' }, 400)
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 100) return c.json({ error: 'Add between 1 and 100 items to your bag.' }, 400)
  const items = order.items as OrderItem[]
  if (items.some((item) => !item || typeof item.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) return c.json({ error: 'Check the items in your bag.' }, 400)
  if (items.some((item) => item.option !== undefined && (typeof item.option !== 'string' || item.option.length > 80))) return c.json({ error: 'Check the items in your bag.' }, 400)

  const erpUrl = (c.env.ERP_URL ?? '').trim().replace(/\/+$/, '')
  if (!erpUrl) return c.json({ error: 'Ordering is not connected yet. The storefront has no ERP_URL configured.' }, 503)

  let upstream: Response
  try {
    upstream = await fetch(`${erpUrl}/api/public/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: order.email,
        customer: { name: typeof order.name === 'string' ? order.name : undefined, phone: typeof order.phone === 'string' ? order.phone : undefined },
        notes: typeof order.notes === 'string' ? order.notes.slice(0, 1000) : undefined,
        items: items.map((item) => ({ id: item.id, option: item.option, quantity: item.quantity })),
      }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch (err) {
    console.error('ERP order intake unreachable', err)
    return c.json({ error: 'We could not reach the order desk. Please try again, or call us to place the order.' }, 502)
  }

  const result = (await upstream.json().catch(() => null)) as
    | { order_number?: string; subtotal?: number; shipping?: number; total?: number; error?: string }
    | null
  if (!upstream.ok || !result?.order_number) {
    console.error('ERP rejected website order', upstream.status, result)
    const retryable = upstream.status >= 500
    return c.json(
      { error: result?.error ?? (retryable ? 'The order desk is unavailable right now. Please try again shortly.' : 'The order desk could not take that order.') },
      retryable ? 502 : 400,
    )
  }

  return c.json({ reference: result.order_number, subtotal: result.subtotal, shipping: result.shipping, total: result.total }, 201)
})

app.post('/api/newsletter', async (c) => {
  const body = await c.req.json<{ email?: unknown }>().catch(() => null)
  if (typeof body?.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  return c.json({ ok: true, demo: true })
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
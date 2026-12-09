// The SeedPro ERP that runs on Supabase (the Render-hosted "SeedPro ERP").
// It exposes public database functions for the website:
//   get_catalog_for(county)          one row per pack: sku, name, category, pack_size, price, in_stock,
//                                    priced for the branch that serves the county
//   place_online_order_for(county, customer, [{ sku, qty }]) -> { order_no, total, branch_name },
//                                    priced by the ERP and sent to that branch
//   get_catalog()                    the standard prices, used when no county is known
// Branch prices and county assignments are edited by the CEO and branch
// managers on the ERP's Website prices screen.
// Both are callable with the project's publishable key, which is public by
// design (the ERP's own web app ships it). See deploy/railway.md.

import { categories } from '../data/products'

export type SupabaseConfig = { url: string; key: string }

type CatalogRow = {
  product_id: string
  sku: string
  name: string
  category: string | null
  unit: string | null
  pack_size: string | null
  price: number | string
  description: string | null
  image_url: string | null
  in_stock: boolean
}

/** The shape /api/products serves (src/lib/productCatalog.ts reads it). */
export type CatalogProduct = {
  slug: string
  name: string
  category: string
  variants: { label: string | null; price: number; sku: string }[]
}

/** The ERP's SKU for a storefront slug and pack label: "dap-plus" + "50 kg" -> "dap-plus-50kg". */
export function skuFor(slug: string, option?: string | null): string {
  const pack = (option ?? '').replace(/\s+/g, '').toLowerCase()
  return pack ? `${slug.trim().toLowerCase()}-${pack}` : slug.trim().toLowerCase()
}

const categoryKeyByLabel = new Map(categories.map((c) => [c.label.toLowerCase(), c.key]))

function headers(cfg: SupabaseConfig): Record<string, string> {
  const h: Record<string, string> = { apikey: cfg.key, 'content-type': 'application/json' }
  // Legacy anon keys are JWTs and also go in Authorization; publishable keys don't.
  if (cfg.key.startsWith('eyJ')) h.authorization = `Bearer ${cfg.key}`
  return h
}

function rpc(cfg: SupabaseConfig, fn: string, body: unknown, timeout: number): Promise<Response> {
  return fetch(`${cfg.url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: headers(cfg),
    body: JSON.stringify(body ?? {}),
    redirect: 'manual',
    signal: AbortSignal.timeout(timeout),
  })
}

/** Group the ERP's per-pack rows into storefront products. */
export function groupCatalog(rows: CatalogRow[]): CatalogProduct[] {
  const bySlug = new Map<string, CatalogProduct>()
  for (const row of rows) {
    if (!row?.sku) continue
    const pack = row.pack_size?.trim() || null
    const suffix = pack ? `-${pack.replace(/\s+/g, '').toLowerCase()}` : ''
    // SKUs are "<storefront slug>-<pack without spaces>", e.g. calmagzinc-250ml.
    const slug = suffix && row.sku.endsWith(suffix) ? row.sku.slice(0, -suffix.length) : row.sku
    const name = pack && row.name.endsWith(` ${pack}`) ? row.name.slice(0, -(pack.length + 1)) : row.name
    let product = bySlug.get(slug)
    if (!product) {
      product = { slug, name, category: categoryKeyByLabel.get((row.category ?? '').toLowerCase()) ?? 'fertilizer', variants: [] }
      bySlug.set(slug, product)
    }
    product.variants.push({ label: pack, price: Number(row.price), sku: row.sku })
  }
  // The ERP sorts packs by name ("1 litre" before "100 ml"); show the smallest first.
  for (const product of bySlug.values()) product.variants.sort((a, b) => a.price - b.price)
  return [...bySlug.values()]
}

export async function supabaseCatalog(cfg: SupabaseConfig, county?: string): Promise<CatalogProduct[]> {
  try {
    const response = county ? await rpc(cfg, 'get_catalog_for', { p_county: county }, 8000) : await rpc(cfg, 'get_catalog', {}, 8000)
    if (!response.ok) {
      console.error('ERP catalogue request failed', response.status)
      return []
    }
    const rows = await response.json().catch(() => null)
    return Array.isArray(rows) ? groupCatalog(rows as CatalogRow[]) : []
  } catch (err) {
    console.error('ERP catalogue unreachable', err)
    return []
  }
}

export type BranchMap = { default: string; branches: string[]; counties: Record<string, string> }

/** Branches and the counties each one serves, for the website's "Where are you?" prompt. */
export async function supabaseBranches(cfg: SupabaseConfig): Promise<BranchMap | null> {
  try {
    const response = await rpc(cfg, 'website_branch_counties', {}, 8000)
    if (!response.ok) return null
    const body = (await response.json().catch(() => null)) as BranchMap | null
    return body && typeof body.default === 'string' && Array.isArray(body.branches) ? body : null
  } catch {
    return null
  }
}

export type PlacedOrder = { ok: true; reference: string; total: number; branch?: string } | { ok: false; status: number; error: string }

export async function supabasePlaceOrder(
  cfg: SupabaseConfig,
  order: {
    county: string
    name: string
    phone: string
    email: string
    address: string
    notes: string
    items: { id: string; option?: string; quantity: number }[]
  },
): Promise<PlacedOrder> {
  let response: Response
  try {
    response = await rpc(
      cfg,
      'place_online_order_for',
      {
        p_county: order.county,
        p_customer: { name: order.name, phone: order.phone, email: order.email, address: order.address },
        p_items: order.items.map((item) => ({ sku: skuFor(item.id, item.option), qty: item.quantity })),
        p_notes: order.notes,
      },
      // Long enough for a cold start of the database connection.
      20_000,
    )
  } catch (err) {
    console.error('ERP order intake unreachable', err)
    return { ok: false, status: 502, error: 'We could not reach the order desk. Please try again, or call us on +254 719 332 102 to place the order.' }
  }

  const body = (await response.json().catch(() => null)) as unknown
  const row = Array.isArray(body) ? (body[0] as { order_no?: string; total?: number | string; branch_name?: string } | undefined) : undefined
  if (response.ok && row?.order_no) return { ok: true, reference: row.order_no, total: Number(row.total), branch: row.branch_name ?? undefined }

  // The database's messages are written for staff; log them, show customers plain words.
  const message = String((body as { message?: unknown } | null)?.message ?? '')
  console.error('ERP rejected website order', response.status, message)
  if (/not available online/i.test(message)) {
    return { ok: false, status: 409, error: 'One of the items in your bag is no longer sold online. Remove it, or call us on +254 719 332 102 to order it.' }
  }
  if (/valid phone/i.test(message)) return { ok: false, status: 400, error: 'Enter your name and a valid phone number, e.g. 0712 345 678.' }
  if (/quantity/i.test(message)) return { ok: false, status: 400, error: 'Check the quantities in your bag.' }
  if (response.status >= 500 || response.status === 401 || response.status === 403 || response.status < 400) {
    return { ok: false, status: 502, error: 'The order desk is unavailable right now. Please try again shortly, or call us on +254 719 332 102.' }
  }
  return { ok: false, status: 400, error: 'The order desk could not take that order. Please call us on +254 719 332 102 and we will place it for you.' }
}

// M-Pesa payment for website orders, through the ERP's `storefront-api` Edge
// Function. It sends the customer an M-Pesa PIN prompt for the order's own
// total, only to the phone number on the order, and marks the order paid in
// the ERP when Safaricom confirms. The website never sees M-Pesa keys.
//   GET  /api/public/payments                        -> { mpesa, bank, sandbox }
//   POST /api/public/orders/:order_no/pay { phone }  -> 202 { payment_id, status: 'sent' }
//   GET  /api/public/orders/:order_no/payment?phone= -> { status, receipt?, message? }

export type PaymentOptions = { mpesa: boolean; bank: boolean; sandbox: boolean }
export type PaymentResult = { status: number; body: Record<string, unknown> }

const PAY_UNAVAILABLE = "Paying online isn't available right now. You can pay on delivery."

function storefrontApi(cfg: SupabaseConfig, path: string, init: { method: 'GET' | 'POST'; body?: unknown; timeout: number }): Promise<Response> {
  return fetch(`${cfg.url}/functions/v1/storefront-api${path}`, {
    method: init.method,
    headers: headers(cfg),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    redirect: 'manual',
    signal: AbortSignal.timeout(init.timeout),
  })
}

/** Which online payments the ERP has set up. Anything unexpected means none. */
export async function supabasePaymentOptions(cfg: SupabaseConfig): Promise<PaymentOptions> {
  const none = { mpesa: false, bank: false, sandbox: true }
  try {
    const res = await storefrontApi(cfg, '/api/public/payments', { method: 'GET', timeout: 6000 })
    if (!res.ok) return none
    const body = (await res.json().catch(() => null)) as Partial<PaymentOptions> | null
    if (!body) return none
    return { mpesa: body.mpesa === true, bank: body.bank === true, sandbox: body.sandbox !== false }
  } catch {
    return none
  }
}

// The ERP words payment results for staff ("The customer cancelled ..."); say them to the customer.
const FOR_CUSTOMER: Record<string, string> = {
  'The customer cancelled the prompt': 'You cancelled the M-Pesa prompt. You can send it again.',
  'The customer did not answer the prompt in time': 'The M-Pesa prompt timed out before you entered your PIN. You can send it again.',
  'The prompt expired': 'The M-Pesa prompt expired. You can send it again.',
  'Wrong M-Pesa PIN': 'The M-Pesa PIN was wrong. You can send the prompt again.',
  'Not enough money on M-Pesa': "There wasn't enough money on M-Pesa. Top up and send the prompt again, or pay on delivery.",
  'M-Pesa could not send the prompt, try again': "M-Pesa couldn't send the prompt. Please try again.",
}

/** Turn the ERP's messages into words for customers; set-up problems are logged, not shown. */
function customerMessage(message: unknown): string {
  const text = typeof message === 'string' ? message : ''
  if (!text) return 'Something went wrong. Please try again.'
  if (FOR_CUSTOMER[text]) return FOR_CUSTOMER[text]
  if (/^Paid \d/.test(text)) return 'The amount paid did not match the order. Please call us and we will sort it out.'
  if (/MPESA_|secrets|not set up|Could not sign in to M-Pesa/i.test(text)) {
    console.error('M-Pesa set-up problem in the ERP:', text)
    return PAY_UNAVAILABLE
  }
  if (text.startsWith('M-Pesa did not send the prompt')) {
    console.error(text)
    return "M-Pesa couldn't send the prompt just now. Check the number and try again."
  }
  return text
}

async function relay(res: Response): Promise<PaymentResult> {
  const body = ((await res.json().catch(() => null)) ?? {}) as Record<string, unknown>
  if (res.ok) return { status: res.status, body }
  if (res.status >= 500 || res.status === 401 || res.status === 403) {
    console.error('storefront-api', res.status, body)
    return { status: 502, body: { error: PAY_UNAVAILABLE } }
  }
  return { status: res.status, body: { error: customerMessage(body.error) } }
}

export async function supabaseRequestPayment(cfg: SupabaseConfig, orderNo: string, phone: string): Promise<PaymentResult> {
  try {
    const res = await storefrontApi(cfg, `/api/public/orders/${encodeURIComponent(orderNo)}/pay`, { method: 'POST', body: { phone, target: 'mpesa' }, timeout: 30000 })
    return await relay(res)
  } catch (err) {
    console.error('storefront-api pay', err)
    return { status: 502, body: { error: "We couldn't reach M-Pesa just now. Please try again." } }
  }
}

export async function supabasePaymentStatus(cfg: SupabaseConfig, orderNo: string, phone: string): Promise<PaymentResult> {
  try {
    const res = await storefrontApi(cfg, `/api/public/orders/${encodeURIComponent(orderNo)}/payment?phone=${encodeURIComponent(phone)}`, { method: 'GET', timeout: 20000 })
    const out = await relay(res)
    // Only pass on what the page shows.
    if (out.status === 200) {
      const { status, receipt, message } = out.body
      return { status: 200, body: { status, receipt, message: typeof message === 'string' && status !== 'paid' ? customerMessage(message) : undefined } }
    }
    return out
  } catch (err) {
    console.error('storefront-api payment', err)
    return { status: 502, body: { error: "We couldn't check the payment just now." } }
  }
}

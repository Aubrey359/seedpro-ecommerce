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

function rpc(cfg: SupabaseConfig, fn: string, body: unknown, timeout: number, token?: string): Promise<Response> {
  return fetch(`${cfg.url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: token ? { ...headers(cfg), authorization: `Bearer ${token}` } : headers(cfg),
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
    email?: string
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

/** The ERP's steps, in order; an order can also be cancelled at any point. */
const STATUSES = ['new', 'confirmed', 'fulfilled', 'dispatched', 'delivered', 'cancelled'] as const
export type OrderStatus = { reference: string; status: (typeof STATUSES)[number]; paid: boolean; total: number; placedAt: string }

export async function supabaseOrderStatus(cfg: SupabaseConfig, reference: string, phones: string[]): Promise<OrderStatus | null | 'unavailable'> {
  const answers = await Promise.all(
    phones.map(async (phone) => {
      try {
        const response = await rpc(cfg, 'get_online_order_status', { p_order_no: reference, p_phone: phone }, 10_000)
        const rows = (await response.json().catch(() => null)) as unknown
        return response.ok && Array.isArray(rows) ? rows : null
      } catch {
        return null
      }
    }),
  )
  const row = answers.flatMap((rows) => rows ?? [])[0] as { order_no: string; status: OrderStatus['status']; payment_status: string; total: number | string; created_at: string } | undefined
  if (row && STATUSES.includes(row.status)) return { reference: row.order_no, status: row.status, paid: row.payment_status === 'paid', total: Number(row.total), placedAt: row.created_at }
  // "Not found" only when every way of writing the number was really checked.
  return answers.some((rows) => rows === null) ? 'unavailable' : null
}

/** Adds one to today's count. Never fails the visit it counts. */
export async function supabaseRecordVisit(cfg: SupabaseConfig, kind: string, key: string, first: boolean): Promise<void> {
  try {
    const response = await rpc(cfg, 'record_website_visit', { p_kind: kind, p_key: key, p_first: first }, 5000)
    if (!response.ok) console.error('Visit not counted', response.status)
  } catch {
    console.error('Visit not counted: ERP unreachable')
  }
}

type Refused = { ok: false; status: 401 | 403 | 502; error: string }
const NO_ERP: Refused = { ok: false, status: 502, error: 'The ERP is not answering right now. Please try again shortly.' }

export async function supabaseSignIn(cfg: SupabaseConfig, email: string, password: string): Promise<{ ok: true; token: string } | Refused> {
  try {
    const response = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: headers(cfg),
      body: JSON.stringify({ email, password }),
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    })
    const body = (await response.json().catch(() => null)) as { access_token?: unknown } | null
    if (response.ok && typeof body?.access_token === 'string') return { ok: true, token: body.access_token }
    return response.status >= 500 ? NO_ERP : { ok: false, status: 401, error: 'That email and password do not match an ERP account.' }
  } catch {
    return NO_ERP
  }
}

export async function supabaseVisitReport(cfg: SupabaseConfig, token: string, days: number): Promise<{ ok: true; data: unknown } | Refused> {
  try {
    const response = await rpc(cfg, 'website_visit_report', { p_days: days }, 10_000, token)
    if (response.ok) return { ok: true, data: await response.json() }
    if (response.status === 401) return { ok: false, status: 401, error: 'Please sign in again.' }
    if (response.status === 403) return { ok: false, status: 403, error: 'Only an ERP admin or manager can see visitor numbers.' }
    console.error('Visitor report failed', response.status)
    return NO_ERP
  } catch {
    return NO_ERP
  }
}

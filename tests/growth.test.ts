import { afterEach, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

import { guide } from '../src/data/guide'
import { PHOTO_SIZES } from '../src/data/photoSizes'
import { bySlug, products } from '../src/data/products'
import { fill } from '../src/i18n'
import { orderMessage } from '../src/app/lib/whatsapp'
import { HOME } from '../src/lib/pageMeta'
import { photoSet } from '../src/lib/photos'
import { absolutizeHtml, orderReference, phoneForms } from '../src/worker/app'
import app from '../src/worker/index'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const root = `${import.meta.dir}/..`
const html = readFileSync(`${root}/index.html`, 'utf8')
const page = (path: string) => absolutizeHtml(html, new Request(`https://shop.test${path}`))
const env = { SUPABASE_URL: 'https://erp.test', SUPABASE_KEY: 'sb_publishable_x', ASSETS: { fetch: async () => new Response('') } }
let visitor = 0
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  app.request(`https://shop.test${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${++visitor}`, ...headers }, body: JSON.stringify(body) }, env)

test('a shared product link shows that product', () => {
  const out = page('/product/calmagzinc')
  expect(out).toContain('<title>Calmagzinc | Seed Pro Africa</title>')
  expect(out).toContain('<meta property="og:title" content="Calmagzinc" />')
  expect(out).toContain('<meta property="og:image" content="https://shop.test/images/share/calmagzinc.jpg" />')
  expect(out).toContain('<meta property="og:url" content="https://shop.test/product/calmagzinc" />')
  expect(out.match(/<title>/g)).toHaveLength(1)
  for (const p of products) expect(existsSync(`${root}/public/images/share/${p.slug}.jpg`)).toBe(true)
})

test('unknown addresses keep the general page and cannot inject anything', () => {
  const out = page('/product/%22%3E%3Cscript%3Ealert(1)%3C/script%3E')
  expect(out).not.toContain('<script>alert(1)')
  expect(out).toContain(`<title>${HOME.title}</title>`)
  expect(page('/')).toContain(HOME.description!)
  expect(html).toContain(`<title>${HOME.title}</title>`)
})

test('order numbers and phone numbers are understood however they are typed', () => {
  for (const typed of ['WEB-000012', 'web-000012', ' web 12', '12', '#12', '000012']) expect(orderReference(typed)).toBe('WEB-000012')
  for (const bad of ['', '<script>', null, 'x'.repeat(50)]) expect(orderReference(bad)).toBeNull()
  for (const typed of ['0712 345 678', '+254712345678', '254 712 345 678', '712345678', '+254 0712 345 678']) {
    expect(phoneForms(typed)).toContain('0712345678')
    expect(phoneForms(typed)).toContain('+254712345678')
  }
})

test('tracking finds the order and sends back nothing private', async () => {
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const { p_phone } = JSON.parse(String(init.body))
    return Response.json(p_phone === '+254712345678' ? [{ order_no: 'WEB-000012', status: 'dispatched', payment_status: 'unpaid', total: '7700.00', created_at: '2026-12-20T09:00:00Z', name: 'Wanjiku' }] : [])
  }) as unknown as typeof fetch
  const found = await post('/api/track', { reference: '12', phone: '0712 345 678' })
  expect(found.status).toBe(200)
  expect(await found.json()).toEqual({ reference: 'WEB-000012', status: 'dispatched', paid: false, total: 7700, placedAt: '2026-12-20T09:00:00Z' })
  expect((await post('/api/track', { reference: '12', phone: '0799 999 999' })).status).toBe(404)
  expect((await post('/api/track', { reference: '12', phone: 'abc' })).status).toBe(400)
})

test('an ERP outage is not reported as a missing order', async () => {
  globalThis.fetch = (async () => new Response('', { status: 500 })) as unknown as typeof fetch
  expect((await post('/api/track', { reference: '12', phone: '0712 345 678' })).status).toBe(502)
})

test('visits are counted only for real pages and real visitors', async () => {
  const sent: unknown[] = []
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)))
    return new Response(null, { status: 204 })
  }) as unknown as typeof fetch
  const phone = { 'user-agent': 'Mozilla/5.0 (Linux; Android 14)' }
  expect((await post('/api/visit', { kind: 'view', key: '/product/dap-plus', first: true }, phone)).status).toBe(204)
  await post('/api/visit', { kind: 'view', key: '/admin' }, phone)
  await post('/api/visit', { kind: 'visitor', key: '' }, phone)
  await post('/api/visit', { kind: 'view', key: '/' }, { 'user-agent': 'Googlebot/2.1' })
  expect(sent).toEqual([{ p_kind: 'view', p_key: '/product/dap-plus', p_first: true }])
})

test('visitor numbers need a signed-in admin or manager', async () => {
  expect((await app.request('https://shop.test/api/stats?days=7', {}, env)).status).toBe(401)
  globalThis.fetch = (async () => Response.json({ message: 'Not allowed' }, { status: 403 })) as unknown as typeof fetch
  expect((await app.request('https://shop.test/api/stats?days=7', { headers: { authorization: 'Bearer x' } }, env)).status).toBe(403)
})

test('the WhatsApp order lists product, pack, quantity and total', () => {
  const text = orderMessage([{ name: 'DAP Plus', option: '50 kg', quantity: 2, price: 6700 }], 'Nakuru', fill, 'https://shop.test/product/dap-plus')
  expect(text).toBe('Hello SeedPro, I would like to order:\n\n• 2 × DAP Plus (50 kg): KSh 13,400\n\nProducts: KSh 13,400\nDelivery: KSh 1,000\nTotal: KSh 14,400\nCounty: Nakuru\n\nhttps://shop.test/product/dap-plus')
})

test('the crop guide only names products we sell', () => {
  for (const entry of guide) for (const stage of entry.stages) for (const pick of stage.picks) expect(bySlug(pick.slug)?.slug).toBe(pick.slug)
})

test('every small copy the pages ask for exists', () => {
  for (const src of Object.keys(PHOTO_SIZES)) {
    for (const part of photoSet(src, '50vw').srcSet!.split(', ')) expect(existsSync(`${root}/public${part.split(' ')[0]}`)).toBe(true)
  }
  for (const p of products) expect(PHOTO_SIZES[p.image]).toBeDefined()
})

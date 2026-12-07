import { afterEach, expect, test } from 'bun:test'
import app from '../src/worker/index'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

const env = { ERP_URL: 'https://erp.example.test/', ASSETS: { fetch: async () => new Response('') } }

const validOrder = {
  name: 'Wanjiku',
  email: 'buyer@example.test',
  phone: '0712 345 678',
  delivery: { county: "Murang'a", town: 'Kabati', landmark: 'Next to the market' },
  items: [{ id: 'dap-plus', option: '50 kg', quantity: 2 }],
}

function postOrder(body: unknown) {
  return app.request(
    'https://example.test/api/orders',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    env,
  )
}

test('malformed order input is rejected with JSON rather than a server error', async () => {
  for (const body of ['null', '[]', '{}', '{', '{"email": {}}']) {
    const response = await app.request('https://example.test/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(response.status).toBeLessThan(500)
    expect((await response.json()).error).toBeString()
  }
})

test('oversized requests and unknown API routes never fall through to HTML', async () => {
  const oversized = await app.request('https://example.test/api/orders', {
    method: 'POST',
    body: 'x'.repeat(20_000),
  })
  expect(oversized.status).toBe(413)
  for (const path of ['/api/missing', '/api/newsletter']) {
    const missing = await app.request(`https://example.test${path}`, { method: 'POST' })
    expect(missing.status).toBe(404)
    expect((await missing.json()).error).toBeString()
  }
})

test('an order without a usable delivery address is rejected before reaching the ERP', async () => {
  let called = false
  globalThis.fetch = (async () => {
    called = true
    return new Response('{}')
  }) as unknown as typeof fetch
  const bad = [
    { delivery: undefined },
    { delivery: { ...validOrder.delivery, county: 'Atlantis' } },
    { delivery: { ...validOrder.delivery, town: '   ' } },
    { delivery: { ...validOrder.delivery, landmark: '' } },
    { delivery: { ...validOrder.delivery, landmark: 'x'.repeat(161) } },
    { notes: 'x'.repeat(501) },
  ]
  for (const patch of bad) {
    const response = await postOrder({ ...validOrder, ...patch })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBeString()
  }
  expect(called).toBe(false)
})

test('the delivery address reaches the ERP in the order notes', async () => {
  let sent: { url: string; body: any } | null = null
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, body: JSON.parse(String(init.body)) }
    return Response.json({ order_number: 'WEB-1001', subtotal: 13400, shipping: 0, total: 13400 }, { status: 201 })
  }) as unknown as typeof fetch

  const response = await postOrder({ ...validOrder, notes: 'Call after 2 pm' })
  expect(response.status).toBe(201)
  expect((await response.json()).reference).toBe('WEB-1001')
  expect(sent!.url).toBe('https://erp.example.test/api/public/orders')
  expect(sent!.body.notes).toBe("Delivery: Kabati, Murang'a County\nLandmark: Next to the market\nCustomer notes: Call after 2 pm")
  expect(sent!.body.items).toEqual([{ id: 'dap-plus', option: '50 kg', quantity: 2 }])
})

test('robots.txt and sitemap.xml use the domain the site is served from', async () => {
  globalThis.fetch = (async () => {
    throw new Error('ERP down')
  }) as unknown as typeof fetch

  const robots = await app.request('https://shop.seedpro.test/robots.txt', {}, env)
  expect(await robots.text()).toContain('Sitemap: https://shop.seedpro.test/sitemap.xml')

  const sitemap = await app.request('https://shop.seedpro.test/sitemap.xml', {}, env)
  expect(sitemap.headers.get('content-type')).toContain('xml')
  const xml = await sitemap.text()
  expect(xml).toContain('<loc>https://shop.seedpro.test/shop</loc>')
  // With the ERP unreachable it falls back to the built-in catalogue.
  expect(xml).toContain('<loc>https://shop.seedpro.test/product/dap-plus</loc>')
})

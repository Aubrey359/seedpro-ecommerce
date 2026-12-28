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
  expect(sent!.body.customer).toEqual({ name: 'Wanjiku', phone: '0712 345 678', address: "Next to the market, Kabati, Murang'a County" })
})

test("the ERP's staff-facing errors are never shown to customers", async () => {
  const cases: [number, unknown, number, RegExp][] = [
    [409, { error: 'Unknown product "dap-plus" (50 kg). Re-import the storefront catalogue into the ERP (bun run db:import).' }, 409, /no longer sold online/],
    [400, { error: 'customer.phone: String must contain at most 40 character(s)' }, 400, /call us/],
    [500, null, 502, /unavailable/],
    [401, { error: 'Unauthorized' }, 502, /unavailable/],
  ]
  for (const [status, body, expected, message] of cases) {
    globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch
    const response = await postOrder(validOrder)
    expect(response.status).toBe(expected)
    const { error } = await response.json()
    expect(error).toMatch(message)
    expect(error).not.toContain('db:import')
    expect(error).not.toContain('customer.phone')
  }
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

test('ERP requests carry the Access service token and never follow redirects', async () => {
  const seen: { url: string; headers: Headers; redirect?: RequestRedirect }[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    seen.push({ url, headers: new Headers(init.headers), redirect: init.redirect })
    // What Access answers when the token is missing or not allowed.
    return new Response(null, { status: 302, headers: { location: 'https://seedpro.cloudflareaccess.com/cdn-cgi/access/login' } })
  }) as unknown as typeof fetch
  const tokenEnv = { ...env, CF_ACCESS_CLIENT_ID: 'id.access', CF_ACCESS_CLIENT_SECRET: 'not-a-real-secret' }

  const products = await app.request('https://example.test/api/products', {}, tokenEnv)
  expect(await products.json()).toEqual([])
  const order = await app.request(
    'https://example.test/api/orders',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validOrder) },
    tokenEnv,
  )
  expect(order.status).toBe(502)
  expect((await order.json()).error).toBeString()

  expect(seen).toHaveLength(2)
  for (const request of seen) {
    expect(request.redirect).toBe('manual')
    expect(request.headers.get('CF-Access-Client-Id')).toBe('id.access')
    expect(request.headers.get('CF-Access-Client-Secret')).toBe('not-a-real-secret')
  }
  expect(seen[1].headers.get('content-type')).toBe('application/json')

  const health = await (await app.request('https://example.test/api/health', {}, tokenEnv)).json()
  expect(health).toEqual({ ok: true, erp: true, erpKind: 'seedpro-system', erpAccessToken: true })
})

test('the Render storefront key is sent, and a bare host:port ERP address works', async () => {
  let seen: { url: string; headers: Headers } | null = null
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    seen = { url, headers: new Headers(init.headers) }
    return Response.json([])
  }) as unknown as typeof fetch
  await app.request('https://example.test/api/products', {}, { ...env, ERP_URL: 'seedpro-erp:10000', STOREFRONT_KEY: 'shared-key' })
  expect(seen!.url).toBe('http://seedpro-erp:10000/api/public/products')
  expect(seen!.headers.get('X-Storefront-Key')).toBe('shared-key')
})

test('pages get absolute share and canonical links for the public domain', async () => {
  const { absolutizeHtml } = await import('../src/worker/app')
  const html = '<head><meta property="og:url" content="/" /><meta property="og:image" content="/images/a.jpg" /><meta name="twitter:image" content="/images/a.jpg" /></head>'
  const out = absolutizeHtml(html, new Request('http://internal:10000/shop', { headers: { 'x-forwarded-proto': 'https', host: 'shop.example.test' } }))
  expect(out).toContain('og:url" content="https://internal:10000/shop"')
  expect(out).toContain('<link rel="canonical" href="https://internal:10000/shop" />')
  expect(out).toContain('twitter:image" content="https://internal:10000/images/a.jpg"')
})

test('without a service token configured, no Access headers are sent', async () => {
  let headers = new Headers()
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    headers = new Headers(init.headers)
    return Response.json([])
  }) as unknown as typeof fetch
  await app.request('https://example.test/api/products', {}, env)
  expect(headers.has('CF-Access-Client-Id')).toBe(false)
  expect(headers.has('CF-Access-Client-Secret')).toBe(false)
})

const sbEnv = { ...env, ERP_URL: '', SUPABASE_URL: 'https://proj.supabase.test/', SUPABASE_KEY: 'sb_publishable_test' }

test('the Supabase ERP catalogue is grouped into storefront products', async () => {
  let seen: { url: string; headers: Headers } | null = null
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    seen = { url, headers: new Headers(init.headers) }
    return Response.json([
      { product_id: 'b', sku: 'calmagzinc-1litre', name: 'Calmagzinc 1 litre', category: 'Foliar liquid fertilizers', unit: 'pcs', pack_size: '1 litre', price: '830', description: null, image_url: null, in_stock: false },
      { product_id: 'a', sku: 'calmagzinc-100ml', name: 'Calmagzinc 100 ml', category: 'Foliar liquid fertilizers', unit: 'pcs', pack_size: '100 ml', price: 130, description: null, image_url: null, in_stock: false },
      { product_id: 'c', sku: 'common-salt-coarse-10kg', name: 'Common Salt (Coarse) 10 kg', category: 'Salts', unit: 'pcs', pack_size: '10 kg', price: 200, description: null, image_url: null, in_stock: true },
    ])
  }) as unknown as typeof fetch

  const products = await (await app.request('https://example.test/api/products', {}, sbEnv)).json()
  expect(seen!.url).toBe('https://proj.supabase.test/rest/v1/rpc/get_catalog')
  expect(seen!.headers.get('apikey')).toBe('sb_publishable_test')
  expect(seen!.headers.has('authorization')).toBe(false)
  expect(products).toEqual([
    { slug: 'calmagzinc', name: 'Calmagzinc', category: 'foliar', variants: [{ label: '100 ml', price: 130, sku: 'calmagzinc-100ml' }, { label: '1 litre', price: 830, sku: 'calmagzinc-1litre' }] },
    { slug: 'common-salt-coarse', name: 'Common Salt (Coarse)', category: 'salt', variants: [{ label: '10 kg', price: 200, sku: 'common-salt-coarse-10kg' }] },
  ])
  const health = await (await app.request('https://example.test/api/health', {}, sbEnv)).json()
  expect(health.erpKind).toBe('supabase')
})

test('orders go to place_online_order_for with the county, ERP SKUs, the address and notes', async () => {
  let sent: { url: string; body: any } | null = null
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, body: JSON.parse(String(init.body)) }
    return Response.json([{ order_no: 'ON-000123', total: 14400, branch_name: 'Kenol' }])
  }) as unknown as typeof fetch

  const response = await app.request(
    'https://example.test/api/orders',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...validOrder, notes: 'Call after 2 pm' }) },
    sbEnv,
  )
  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ reference: 'ON-000123', total: 14400, branch: 'Kenol' })
  expect(sent!.url).toBe('https://proj.supabase.test/rest/v1/rpc/place_online_order_for')
  expect(sent!.body).toEqual({
    p_county: "Murang'a",
    p_customer: { name: 'Wanjiku', phone: '0712 345 678', email: 'buyer@example.test', address: "Next to the market, Kabati, Murang'a County" },
    p_items: [{ sku: 'dap-plus-50kg', qty: 2 }],
    p_notes: "Delivery: Kabati, Murang'a County\nLandmark: Next to the market\nCustomer notes: Call after 2 pm",
  })
})

test('the catalogue is priced for the county asked for, and only for known counties', async () => {
  const calls: { url: string; body: any }[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) })
    return Response.json([])
  }) as unknown as typeof fetch
  await app.request('https://example.test/api/products?county=Nakuru', {}, sbEnv)
  await app.request('https://example.test/api/products?county=Atlantis', {}, sbEnv)
  await app.request('https://example.test/api/products', {}, sbEnv)
  expect(calls.map((c) => c.url.split('/rpc/')[1])).toEqual(['get_catalog_for', 'get_catalog', 'get_catalog'])
  expect(calls[0].body).toEqual({ p_county: 'Nakuru' })
})

test("the Supabase ERP's errors become plain customer messages", async () => {
  const cases: [number, unknown, number, RegExp][] = [
    [400, { code: 'P0001', message: 'Product dap-plus-50kg is not available online' }, 409, /no longer sold online/],
    [400, { code: 'P0001', message: 'Customer name and a valid phone number are required' }, 400, /valid phone/],
    [401, { message: 'Invalid API key' }, 502, /unavailable/],
    [503, null, 502, /unavailable/],
  ]
  for (const [status, body, expected, message] of cases) {
    globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch
    const response = await app.request(
      'https://example.test/api/orders',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validOrder) },
      sbEnv,
    )
    expect(response.status).toBe(expected)
    const { error } = await response.json()
    expect(error).toMatch(message)
    expect(error).not.toContain('P0001')
    expect(error).not.toContain('dap-plus-50kg')
  }
  // Without a usable phone number the ERP is never called.
  let called = false
  globalThis.fetch = (async () => ((called = true), Response.json([]))) as unknown as typeof fetch
  const noPhone = await app.request(
    'https://example.test/api/orders',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...validOrder, phone: '12' }) },
    sbEnv,
  )
  expect(noPhone.status).toBe(400)
  expect(called).toBe(false)
})

test('branches come from website_branch_counties, and fail closed when the ERP is unreachable', async () => {
  const map = { default: 'Kenol', branches: ['Kenol', 'Nakuru'], counties: { Nakuru: 'Nakuru' } }
  let url = ''
  globalThis.fetch = (async (u: string) => {
    url = u
    return Response.json(map)
  }) as unknown as typeof fetch
  const ok = await app.request('https://example.test/api/branches', {}, sbEnv)
  expect(ok.status).toBe(200)
  expect(await ok.json()).toEqual(map)
  expect(url).toBe('https://proj.supabase.test/rest/v1/rpc/website_branch_counties')

  globalThis.fetch = (async () => new Response('down', { status: 503 })) as unknown as typeof fetch
  const down = await app.request('https://example.test/api/branches', {}, sbEnv)
  expect(down.status).toBe(503)
})

const payEnv = { ERP_URL: 'https://erp.example.test/functions/v1/storefront-api', ASSETS: { fetch: async () => new Response('') } }
const sbPayEnv = { SUPABASE_URL: 'https://proj.supabase.test', SUPABASE_KEY: 'sb_publishable_x', ASSETS: { fetch: async () => new Response('') } }

test('payment options come from the ERP, and anything unclear hides the buttons', async () => {
  let url = ''
  globalThis.fetch = (async (u: string) => {
    url = u
    return Response.json({ mpesa: true, bank: true, sandbox: true })
  }) as unknown as typeof fetch
  const ok = await app.request('https://example.test/api/payments', {}, sbPayEnv)
  expect(await ok.json()).toEqual({ mpesa: true, bank: true, sandbox: true })
  expect(url).toBe('https://proj.supabase.test/functions/v1/storefront-api/api/public/payments')

  globalThis.fetch = (async () => new Response('down', { status: 500 })) as unknown as typeof fetch
  expect(await (await app.request('https://example.test/api/payments', {}, payEnv)).json()).toEqual({ mpesa: false, bank: false, sandbox: false })
  globalThis.fetch = (async () => {
    throw new Error('offline')
  }) as unknown as typeof fetch
  expect(await (await app.request('https://example.test/api/payments', {}, payEnv)).json()).toEqual({ mpesa: false, bank: false, sandbox: false })
  // No ERP configured at all.
  expect(await (await app.request('https://example.test/api/payments')).json()).toEqual({ mpesa: false, bank: false, sandbox: false })
})

test('a payment prompt is forwarded with only the phone and till, never an amount', async () => {
  let sent: { url: string; body: any } | null = null
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, body: JSON.parse(String(init.body)) }
    return Response.json({ payment_id: 'p1', status: 'sent' }, { status: 202 })
  }) as unknown as typeof fetch
  const response = await app.request(
    'https://example.test/api/orders/WEB-1001/pay',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: '0712 345 678', target: 'bank', amount: 1 }) },
    payEnv,
  )
  expect(response.status).toBe(202)
  expect(sent!.url).toBe('https://erp.example.test/functions/v1/storefront-api/api/public/orders/WEB-1001/pay')
  expect(sent!.body).toEqual({ phone: '0712 345 678', target: 'bank' })
})

test('bad payment requests are refused before reaching the ERP; ERP refusals reach the customer', async () => {
  let called = 0
  globalThis.fetch = (async () => {
    called++
    return Response.json({ error: 'Too many payment prompts for this order. Try again in an hour.' }, { status: 429 })
  }) as unknown as typeof fetch
  const post = (ref: string, body: unknown) =>
    app.request(`https://example.test/api/orders/${ref}/pay`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, payEnv)
  expect((await post('WEB-1001', { phone: '12' })).status).toBe(400)
  expect((await post('WEB%2F1001', { phone: '0712345678' })).status).toBe(404)
  expect(called).toBe(0)
  const limited = await post('WEB-1001', { phone: '0712345678' })
  expect(limited.status).toBe(429)
  expect((await limited.json()).error).toContain('Too many')

  globalThis.fetch = (async () => Response.json({ error: 'Safaricom: Invalid Access Token' }, { status: 400 })) as unknown as typeof fetch
  const failed = await post('WEB-1001', { phone: '0712345678' })
  expect(failed.status).toBe(400)
  expect((await failed.json()).error).not.toContain('Access Token')
})

test('payment status is passed through and odd answers become errors', async () => {
  let url = ''
  globalThis.fetch = (async (u: string) => {
    url = u
    return Response.json({ status: 'paid', receipt: 'QWE123RTY' })
  }) as unknown as typeof fetch
  const paid = await app.request('https://example.test/api/orders/WEB-1001/payment?phone=0712%20345%20678', {}, payEnv)
  expect(await paid.json()).toEqual({ status: 'paid', receipt: 'QWE123RTY' })
  expect(paid.headers.get('cache-control')).toBe('no-store')
  expect(url).toBe('https://erp.example.test/functions/v1/storefront-api/api/public/orders/WEB-1001/payment?phone=0712%20345%20678')

  globalThis.fetch = (async () => Response.json({ status: 'weird' })) as unknown as typeof fetch
  expect((await app.request('https://example.test/api/orders/WEB-1001/payment?phone=0712345678', {}, payEnv)).status).toBe(502)
  globalThis.fetch = (async () => Response.json({ error: 'Order not found for that phone number' }, { status: 404 })) as unknown as typeof fetch
  expect((await app.request('https://example.test/api/orders/WEB-1001/payment?phone=0712345678', {}, payEnv)).status).toBe(404)
  expect((await app.request('https://example.test/api/orders/WEB-1001/payment', {}, payEnv)).status).toBe(404)
})

test('email is optional at checkout, but a malformed one is refused', async () => {
  let sent: any = null
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    sent = JSON.parse(String(init.body))
    return Response.json([{ order_no: 'ON-000124', total: 14400, branch_name: 'Kenol' }])
  }) as unknown as typeof fetch
  const { email: _email, ...noEmail } = validOrder
  for (const body of [noEmail, { ...validOrder, email: '  ' }]) {
    const response = await app.request('https://example.test/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, sbEnv)
    expect(response.status).toBe(201)
    expect(sent.p_customer.email).toBeUndefined()
  }
  const bad = await app.request('https://example.test/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...validOrder, email: 'not-an-email' }) }, sbEnv)
  expect(bad.status).toBe(400)
})

test('one visitor cannot flood the order desk, and the limit is per visitor', async () => {
  let calls = 0
  globalThis.fetch = (async () => {
    calls++
    return Response.json([{ order_no: 'ON-000125', total: 14400, branch_name: 'Kenol' }])
  }) as unknown as typeof fetch
  const order = (ip: string) =>
    app.request('https://example.test/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `1.2.3.4, ${ip}` }, body: JSON.stringify(validOrder) }, sbEnv)
  const statuses: number[] = []
  for (let i = 0; i < 9; i++) statuses.push((await order('203.0.113.7')).status)
  expect(statuses.slice(0, 8).every((s) => s === 201)).toBe(true)
  const limited = await order('203.0.113.7')
  expect(limited.status).toBe(429)
  expect(limited.headers.get('retry-after')).toBeTruthy()
  expect((await limited.json()).error).toMatch(/Too many/)
  expect(statuses[8]).toBe(429)
  expect(calls).toBe(8)
  // A spoofed first X-Forwarded-For entry does not dodge the limit; another visitor is unaffected.
  expect((await order('198.51.100.9')).status).toBe(201)
})

test('the sitemap lists the blog and every post', async () => {
  const { posts } = await import('../src/data/posts')
  const xml = await (await app.request('https://seedpro.example/sitemap.xml', {}, env)).text()
  expect(xml).toContain('<loc>https://seedpro.example/blog</loc>')
  for (const post of posts) expect(xml).toContain(`<loc>https://seedpro.example/blog/${post.slug}</loc>`)
})

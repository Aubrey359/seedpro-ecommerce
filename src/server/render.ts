// Render entry: runs the storefront as an ordinary Bun web server.
// Same routes as the Cloudflare Worker (src/worker/app.ts); static files come
// from the Vite build in dist/client. Start with `bun src/server/render.ts`
// after `bun run build`. See deploy/render.md.
import { Hono, type Context } from 'hono'
import { serveStatic } from 'hono/bun'

import { absolutizeHtml, app } from '../worker/app'

// This project's types are Cloudflare's; only this file runs on Bun.
declare const Bun: {
  file(path: string): { exists(): Promise<boolean>; text(): Promise<string> }
  serve(options: { port: number; hostname: string; fetch: (request: Request) => Response | Promise<Response> }): unknown
}

const root = './dist/client'
const indexFile = Bun.file(`${root}/index.html`)
if (!(await indexFile.exists())) {
  console.error(`${root}/index.html is missing: run \`bun run build\` first.`)
  process.exit(1)
}
const indexHtml = await indexFile.text()

const server = new Hono()

// Render probes this to decide whether a deploy is healthy.
server.get('/healthz', (c) => c.text('ok'))

server.route('/', app)

const page = (c: Context) => c.html(absolutizeHtml(indexHtml, c.req.raw))
server.get('/', page)
server.get('/index.html', page)

// Hashed build output never changes under the same name: cache it for a year.
server.use('/assets/*', async (c, next) => {
  await next()
  if (c.res.ok) c.header('Cache-Control', 'public, max-age=31536000, immutable')
})
// Photos keep their names when replaced, so phones may reuse them for a day and
// then refresh them in the background.
server.use('/images/*', async (c, next) => {
  await next()
  // A missing photo is answered with the app's own page; never keep that.
  if (c.res.ok && c.res.headers.get('content-type')?.startsWith('image/')) c.header('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
})
server.use('/*', serveStatic({ root }))

// Every other path is a page of the single-page app.
server.get('*', page)

const port = Number(process.env.PORT) || 10000
Bun.serve({ port, hostname: '0.0.0.0', fetch: server.fetch })
console.log(`SeedPro storefront listening on http://0.0.0.0:${port}`)

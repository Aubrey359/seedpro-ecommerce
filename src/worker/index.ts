// Cloudflare Worker entry: the shared routes in ./app, then the static assets.
import { absolutizeHtml, app } from './app'

app.all('*', async (c) => {
  const response = await c.env.ASSETS.fetch(c.req.raw)
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  const headers = new Headers(response.headers)
  headers.delete('content-length')
  return new Response(absolutizeHtml(await response.text(), c.req.raw, c.env), { status: response.status, headers })
})

export default app

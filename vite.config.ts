import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

import app from './src/worker/index'

// The Cloudflare plugin runs the Worker (and the /api routes) inside the dev
// server. Set VITE_WORKER=off to run the storefront on its own, which is
// useful when workerd cannot reach the dev server on this machine: the
// middleware below then serves the same Worker routes from Node, so the demo
// checkout and newsletter forms still work.
const useWorker = process.env.VITE_WORKER !== 'off'

// Structural Node types: the Worker types in this project shadow node:http.
type NodeRequest = {
  url?: string
  method?: string
  headers: Record<string, string | string[] | undefined>
  on: (event: string, listener: (chunk: unknown) => void) => void
}
type NodeResponse = {
  statusCode: number
  setHeader: (name: string, value: string) => void
  end: (body?: unknown) => void
}

function apiRoutes(): Plugin {
  return {
    name: 'seedpro-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (rawReq, rawRes, next) => {
        const req = rawReq as unknown as NodeRequest
        const res = rawRes as unknown as NodeResponse
        if (!req.url?.startsWith('/api/')) return next()
        try {
          const method = req.method ?? 'GET'
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string' && key !== 'host' && key !== 'content-length') headers.set(key, value)
          }
          const body =
            method === 'GET' || method === 'HEAD'
              ? undefined
              : await new Promise<string>((resolve) => {
                  let data = ''
                  req.on('data', (chunk: unknown) => {
                    data += String(chunk)
                  })
                  req.on('end', () => resolve(data))
                })
          const response = await app.request(new URL(req.url, 'http://127.0.0.1'), { method, headers, body })
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(new Uint8Array(await response.arrayBuffer()))
        } catch {
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: 'The dev API could not handle that request.' }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ...(useWorker ? [cloudflare()] : [apiRoutes()])],
  server: { port: 5173, strictPort: false },
})

import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The Cloudflare plugin runs the Worker (and the /api routes) inside the dev
// server. Set VITE_WORKER=off to run the storefront on its own, which is
// useful when workerd cannot reach the dev server on this machine.
const useWorker = process.env.VITE_WORKER !== 'off'

export default defineConfig({
  plugins: [react(), tailwindcss(), ...(useWorker ? [cloudflare()] : [])],
  server: { port: 5173, strictPort: false },
})

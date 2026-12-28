# SeedPro

A fertilizer storefront for SeedPro: home page with hero, new arrivals,
categories, a trial-plot feature and bestsellers; a shop page with category
and price filters and sorting; product pages with pack sizes, quantity and
application accordions; a slide-out bag with free-shipping progress; and a
demo checkout with an order confirmation. The bag persists in the browser.

## Run it

```sh
bun install
bun run dev        # http://localhost:5173
bun run build      # dist/client (assets) + dist/store/index.js (Worker)
```

`bun run dev` runs the Worker inside the dev server through the Cloudflare
plugin. If workerd cannot reach the dev server on your machine, start the
storefront on its own with the API still working:

```sh
VITE_WORKER=off bun run dev
```

That mode serves `/api/*` from the same Hono app in `src/worker/index.ts`
through Vite middleware, so checkout can be tested. Production builds always use the real Worker.

## Make it yours

- `src/data/products.ts` is the catalogue: the eleven fertilizers, the five
  categories, prices, pack sizes and application copy. Images live in
  `public/images`.
  After adding or changing a photo run `python3 scripts/photos.py` (small copies
  for phones); after adding or renaming a product run
  `bun scripts/share-images.mjs <slug>` (the picture shown when its link is shared).
- `src/i18n/` — the Kiswahili text: `sw.ts` (pages), `swProducts.ts`, `swPosts.ts`.
  `tests/i18n.test.ts` fails when something is missing or a rate differs from the English.
- `src/data/guide.ts` — which products the crop and livestock guide shows.
- `/stats` — visitor numbers, for ERP admins and managers. Needs the migration in
  `deploy/supabase/2026-12-28-website-visits.sql`.
- Each pack size carries its own price: `options.values` is a list of
  `{ label, price }`. The product's `price` is the cheapest pack, which is
  what cards show (prefixed with "from" when the packs differ); the price
  actually charged comes from the chosen pack via `priceFor()`.
- `src/app/pages/*` are the screens; `src/app/components/*` the pieces
  (nav, bag drawer, product card, footer, primitives).
- `src/styles.css` holds the tokens: cream canvas, ink text, a single
  terracotta accent, Instrument Serif for display type and Inter for the rest.
- `src/worker/app.ts` reads the catalogue from the ERP (`/api/products`),
  sends orders to it (`/api/orders`), and serves `robots.txt`, `sitemap.xml`
  and the absolute social-preview and canonical URLs for whatever domain the
  site runs on. The live ERP keeps its data in Supabase: set `SUPABASE_URL`
  and `SUPABASE_KEY` (`src/worker/supabase.ts`). `ERP_URL` instead connects a
  `seedpro-system` server. Locally, put them in `.dev.vars`.
- Checkout asks for a county (`src/data/counties.ts`), town and landmark.
  The Worker sends the address both as the customer's address and at the top
  of the order notes, where the sales desk sees it with each order.
- After an order is placed, the confirmation page offers "Pay with M-Pesa"
  (and "Pay into bank (via M-Pesa)") when the ERP says those prompts are set
  up (`src/app/components/MpesaPay.tsx`). The Worker forwards
  `/api/payments`, `/api/orders/:ref/pay` and `/api/orders/:ref/payment` to
  the ERP's `storefront-api` edge function (`<SUPABASE_URL>/functions/v1/storefront-api`,
  or `ERP_URL`). The ERP charges the order's own total and checks the phone
  on the order; paying on delivery stays open either way.

## Deploy

- **Railway** (live): the shop in the `seedpro` project, connected to the
  Supabase-backed ERP. See `deploy/railway.md` for addresses, settings and
  remaining steps.
- **Render** (alternative, for a `seedpro-system` ERP): `render.yaml` and
  `deploy/render.md`. The storefront runs as a Bun server
  (`src/server/render.ts`, `Dockerfile`).
- **Cloudflare Workers**: `bun run build`, then `npx wrangler deploy`, with
  the ERP reached through a Cloudflare Tunnel (`docs/erp-tunnel.md`).

Both share the routes in `src/worker/app.ts`.

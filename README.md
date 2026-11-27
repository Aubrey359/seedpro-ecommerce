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

That mode serves `/api/orders` and `/api/newsletter` from the same Hono
app in `src/worker/index.ts` through Vite middleware, so the demo checkout
can be tested. Production builds always use the real Worker.

## Make it yours

- `src/data/products.ts` is the catalogue: the eleven fertilizers, the five
  categories, prices, pack sizes and application copy. Images live in
  `public/images`.
- Each pack size carries its own price: `options.values` is a list of
  `{ label, price }`. The product's `price` is the cheapest pack, which is
  what cards show (prefixed with "from" when the packs differ); the price
  actually charged comes from the chosen pack via `priceFor()`.
- `src/app/pages/*` are the screens; `src/app/components/*` the pieces
  (nav, bag drawer, product card, footer, primitives).
- `src/styles.css` holds the tokens: cream canvas, ink text, a single
  terracotta accent, Instrument Serif for display type and Inter for the rest.
- `src/worker/index.ts` handles `/api/orders` and `/api/newsletter`. The
  checkout is a demo: swap the order handler for a Stripe Checkout session
  (keep the secret in Sites → Secrets) or save orders to D1.

## Deploy with Freebuff Sites

`deploy.json` points at the build output. After `bun run build`, deploy with
the `sites_deploy` tool from this directory.

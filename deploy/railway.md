# SeedPro website on Railway

Live since 7 December 2026:

| What | Where |
|---|---|
| The public website (`seedpro-shop`, Railway project `seedpro`) | https://seedpro-shop-production.up.railway.app |
| The ERP staff log in to (static site on Render, free plan) | https://seedpro-erp.onrender.com |
| The ERP's data: products, prices, orders, stock (Supabase project `seedpro`) | `https://zktosatjlmhsqciljreg.supabase.co` |

```
 Customers ──► seedpro-shop (Railway) ──► Supabase "seedpro" ◄── SeedPro ERP (Render) ◄── Staff
                                           get_catalog()
                                           place_online_order()
```

The website and the ERP never talk to each other directly. Both read and write the
same Supabase database:

- **Catalogue and prices.** The shop calls `get_catalog()`, which returns one row per
  pack for every product marked as sold online. A product shows on the website
  when its ERP SKU is `<storefront slug>-<pack without spaces>`, for example
  `calmagzinc-100ml`. Prices are refreshed on every page load. If Supabase can't
  be reached, the shop shows its built-in prices from `src/data/products.ts`.
- **Prices per branch.** Each customer picks the branch they're close to, then
  their county; the shop then calls `get_catalog_for(county)`, which uses that
  branch's price where one is set and the standard price otherwise. The CEO and
  branch managers set branch prices, and which branch serves each county, on the
  ERP's **Website prices** screen (tables `branch_prices` and `branch_counties`).
  Orders go through `place_online_order_for()`, priced and sent to that branch.
- **Paying with M-Pesa.** After checkout the confirmation page offers "Pay now with
  M-Pesa". The shop passes the order number and phone to the ERP's `storefront-api`
  Edge Function (`/api/public/orders/:order_no/pay`), which sends the PIN prompt for
  the order's own total to the phone on the order, and marks the order paid in the ERP
  when Safaricom confirms. The option only shows once the ERP's M-Pesa secrets are set
  (Supabase → Edge Functions → Secrets) with `MPESA_ENV=production`. While M-Pesa is in
  sandbox mode, staff can try it by opening the site with `?test-payments=1`.
  Pay on delivery stays available.
- **Orders.** Checkout calls `place_online_order()`. The ERP prices the order
  itself from `products.sell_price` (it ignores any price the browser sends), adds
  shipping from its company settings, and returns the order number the customer
  sees. Delivery county, town and landmark go into the order's address and notes.
  Staff then fulfil it in the ERP, which deducts the stock.
- The key the shop uses (`SUPABASE_KEY`) is the project's **publishable** key. It's
  public by design: the ERP's own web pages ship the same key to every browser.
  What it can do is decided by the database's permissions, not by keeping it secret.

Because the ERP on Render is just web pages and the data lives in Supabase, the
Render free plan is fine for it: a restart or a sleep loses nothing.

## Settings (seedpro-shop)

| Variable | Value |
|---|---|
| `PORT` | `10000` |
| `NODE_ENV` | `production` |
| `SUPABASE_URL` | `https://zktosatjlmhsqciljreg.supabase.co` |
| `SUPABASE_KEY` | the project's publishable key (`sb_publishable_…`) |

Health check: `/healthz`. `/api/health` shows `"erpKind": "supabase"` when the
catalogue connection is configured.

The service builds from the `Dockerfile`. There's no `railway.json`: Railway
deprecated that file format (it stops working on 1 January 2027). The health
check is set on the service itself.

`ERP_URL` / `STOREFRONT_KEY` (the `seedpro-system` connection) are still supported
by the code but aren't set; `SUPABASE_URL` takes precedence if both are.

## Still to do

1. **Place one real test order** on the website, find it among the online orders
   in the ERP, then cancel it.
2. **Stock levels.** Every product currently reports `in_stock: false`, because
   no stock has been recorded in the ERP yet. The website doesn't hide products
   for that, and `place_online_order()` doesn't check stock, so orders still go
   through. Record opening stock in the ERP when ready.
3. **Merge pull request #1** in `seedpro-ecommerce`. The live shop was uploaded
   from that branch.
4. **Optional: deploy on every push.** The shop was deployed by uploading code, so
   pushes to GitHub don't redeploy it yet. Install Railway's GitHub app on the
   repository, then in **seedpro-shop → Settings → Source** connect it (branch
   `main`).
5. **Optional: your own domain.** In **seedpro-shop → Settings → Networking**,
   add e.g. `shop.seedpro.co.ke`, and create the DNS record Railway shows. Leave
   the email (MX) records alone. Share links, the sitemap and canonical links
   follow whichever domain is used.

## Redeploying by hand

With the Railway CLI, signed in and linked to the `seedpro` project, from this
repository:

```sh
railway up --service seedpro-shop
```

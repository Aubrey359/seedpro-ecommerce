# Deploying SeedPro on Render

> **Not the live setup.** The live ERP is a static site on Render backed by
> Supabase, and the shop runs on Railway (`deploy/railway.md`). This guide is
> for hosting a `seedpro-system` ERP instead.

Two Render web services, defined together in `render.yaml` (a Render
"Blueprint"):

| Service        | Repository                  | What it is                                   | Plan                  |
|----------------|-----------------------------|----------------------------------------------|-----------------------|
| `seedpro-shop` | `Aubrey359/seedpro-ecommerce` | The public website                          | `0.5c-512mb`          |
| `seedpro-erp`  | `Aubrey359/seedpro-system`    | The ERP staff log in to, with a 1 GB disk  | `0.5c-512mb` + disk   |

```
 Customers ──► seedpro-shop ──(Render private network + STOREFRONT_KEY)──► seedpro-erp ◄── Staff
                                                                              │
                                                                     /var/data/seedpro.db (disk)
```

- The storefront reaches the ERP over Render's **private network**. Both
  services must stay in the same region (`frankfurt`, the closest Render region
  to Kenya).
- The ERP's `/api/public/*` routes accept only requests that carry the shared
  `STOREFRONT_KEY`. Render generates the key and gives it to both services.
  Staff screens and the other `/api/*` routes still need a login.
- This replaces the Cloudflare Tunnel plan in `docs/erp-tunnel.md`: with the
  ERP on Render, there's no office computer to tunnel to.

**Why paid plans:** the ERP keeps everything (orders, stock, accounts, staff) in
one SQLite file. On a free instance the filesystem is wiped on every deploy or
restart, so the ERP needs a paid instance with a disk. The shop could run free,
but free instances fall asleep when idle and take close to a minute to wake,
which would lose customers. Check Render's pricing page for current prices.

**While the ERP redeploys,** it is briefly offline, because a service with a
disk can't run two copies at once. The shop shows its built-in prices
meanwhile, and orders get the "please try again or call us" message. Deploy the
ERP outside business hours.

---

## 1. Get the code onto `main` in both repositories

1. **ERP (`seedpro-system`)**: apply `deploy/seedpro-system-render.patch` from
   this repository:

   ```sh
   cd seedpro-system
   git checkout main
   git apply ../seedpro-ecommerce/deploy/seedpro-system-render.patch
   git add -A && git commit -m "Run on Render: Dockerfile, HOST, storefront key, first CEO account"
   git push
   ```

   The patch makes these changes:
   - Adds a `Dockerfile` (Bun, database at `/var/data/seedpro.db`).
   - Listens on `0.0.0.0` when `HOST` is set. Render needs this; locally it
     still binds to `127.0.0.1`.
   - Requires `X-Storefront-Key` on `/api/public/*` when `STOREFRONT_KEY` is set.
   - Lets `/api/health` answer without a login, for Render's health check.
   - Refuses to start in production without `JWT_SECRET`, because the built-in
     fallback is public.
   - Creates the first CEO account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` on an
     empty database, instead of the seed script's published passwords.
   - Creates the Kenol and Eldoret branches on a fresh database, so website
     orders land on Kenol.

2. **Storefront (`seedpro-ecommerce`)**: merge the branch with this work
   (`ccr-b70a8930-yakrqn`) into `main`.

## 2. Make the ERP repository private

`seedpro-system` is public and its seed script contains every account's
password. On GitHub: **Settings → General → Danger Zone → Change visibility →
Private**. Render can still deploy it once your GitHub account is connected.

## 3. Create the services from the Blueprint

1. Sign in at render.com and connect your GitHub account. Give Render access to
   both repositories.
2. **New → Blueprint**, pick the `seedpro-ecommerce` repository. Render reads
   `render.yaml` and lists `seedpro-erp` and `seedpro-shop`.
3. Render asks for the values marked `sync: false`:
   - `ADMIN_EMAIL`: the CEO's login email.
   - `ADMIN_PASSWORD`: at least 12 characters. Type it straight into Render
     and keep it in a password manager; don't email it.

   If you're moving the existing office database instead (step 5), these are
   only used if the database is empty, so fill them in anyway.
4. Add a payment method if asked (paid instances and the disk), then
   **Apply**. The first build takes a few minutes.

### Or: a storefront service created by hand (no Blueprint)

If you create `seedpro-shop` as a plain web service instead (runtime Node,
which uses Bun because of `bun.lock`), use these settings:

| Setting           | Value                                   |
|-------------------|-----------------------------------------|
| Branch            | `main`, once pull request #1 is merged  |
| Build command     | `bun install && bun run build`          |
| Start command     | `bun run start`                         |
| Health check path | `/healthz`                              |
| Environment       | `ERP_URL` and `STOREFRONT_KEY` (see `render.yaml`), once the ERP service exists |

Without `ERP_URL` the shop runs on its built-in catalogue, and checkout says
ordering is not connected yet.

## 4. Check it

1. `https://seedpro-erp.onrender.com` (Render shows the exact URL) opens the ERP
   login. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. In Render, open `seedpro-erp → Environment`, **delete `ADMIN_PASSWORD`**, and
   save. Change the password inside the ERP if it offers that.
3. `https://seedpro-shop.onrender.com/api/health` should show
   `"erp": true`.
4. Opening `https://seedpro-erp.onrender.com/api/public/products` in a browser
   must say `Unauthorized`. That's the key check working.
5. Place one test order on the shop, find it under **Orders → Website** in the
   ERP, then cancel it.

## 5. Bring over the existing data (if the ERP already runs in the office)

A new Render ERP starts empty. To keep existing orders, stock, customers and
staff accounts, copy the current `data/seedpro.db` onto the Render disk:

1. Stop the office ERP so no new orders arrive mid-copy.
2. Copy `data/seedpro.db` to `/var/data/seedpro.db` on the `seedpro-erp`
   service. Render's disk documentation describes how to transfer a file onto a
   disk (over SSH, for paid services). Then restart the service.
3. Check that the products, orders and logins are there, then retire the office
   copy.

Do **not** run `bun run db:seed` or `bun run db:import` against the Render
database:
- The seed script creates accounts with the passwords published in the repository.
- The importer invents stock levels and sets every cost price to 75% of the
  selling price.

To load products into an empty ERP, add them in the ERP's Products screen with
"Show on website" ticked and the storefront slug and pack label filled in.

## 6. Your own domain (optional)

In each service's **Settings → Custom Domains**, add for example
`shop.seedpro.co.ke` (and `erp.seedpro.co.ke`), then create the DNS records
Render shows, at whoever runs DNS for `seedpro.co.ke`. Leave the email (MX)
records alone. Render issues the HTTPS certificates. Share previews, the
sitemap and canonical links follow whichever domain is used.

## Notes

- `render.yaml` was checked against Render's Blueprint reference (render.com/docs/blueprint-spec).
  `0.5c-512mb` is Render's smallest paid plan (0.5 CPU, 512 MB), formerly called Starter.
- Shipping is charged by the ERP (`FREE_SHIPPING_AT`, `SHIPPING_FEE` in
  `render.yaml`) and shown by the shop (`src/data/products.ts`). Change both
  together.
- The shop still deploys to Cloudflare Workers as before (`wrangler deploy`). The
  Render entry point is `src/server/render.ts`, and both share
  `src/worker/app.ts`.

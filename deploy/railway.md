# SeedPro on Railway

Live since 7 December 2026, in the Railway project **`seedpro`**:

| Service        | Address                                            | What it is                       |
|----------------|----------------------------------------------------|----------------------------------|
| `seedpro-shop` | https://seedpro-shop-production.up.railway.app     | The public website               |
| `seedpro-erp`  | https://seedpro-erp-production.up.railway.app      | The ERP staff log in to          |

```
 Customers ──► seedpro-shop ──(seedpro-erp.railway.internal:10000 + STOREFRONT_KEY)──► seedpro-erp ◄── Staff
                                                                                         │
                                                                           volume at /var/data (seedpro.db)
```

- The shop reaches the ERP over Railway's **private network**
  (`ERP_URL=http://${{seedpro-erp.RAILWAY_PRIVATE_DOMAIN}}:10000`).
- The ERP's `/api/public/*` routes answer only requests carrying
  `STOREFRONT_KEY`. The shop takes the same value by reference
  (`${{seedpro-erp.STOREFRONT_KEY}}`), so it's stored in one place. Staff
  screens and the other `/api/*` routes still need a login.
- The ERP's SQLite database lives on the volume mounted at `/var/data`, so it
  survives deploys and restarts.
- `JWT_SECRET` and `STOREFRONT_KEY` were generated at random straight into
  Railway. Nobody has seen them, and there's no need to.

## Settings

**seedpro-erp**

| Variable | Value |
|---|---|
| `PORT` | `10000` |
| `HOST` | `0.0.0.0` (use `::` in a Railway project created before 16 Oct 2025, whose private network is IPv6-only) |
| `NODE_ENV` | `production` (the ERP then refuses to start without `JWT_SECRET`) |
| `DB_PATH` | `/var/data/seedpro.db` |
| `JWT_SECRET`, `STOREFRONT_KEY` | random, generated |
| `FREE_SHIPPING_AT`, `SHIPPING_FEE` | `10000`, `1000`. Must match `src/data/products.ts` in the shop. |
| `ADMIN_EMAIL` | `ceo@seedpro.co.ke` |
| `ADMIN_PASSWORD` | **you set this** (see below), then delete it |

Health check: `/api/health`.

**seedpro-shop**

| Variable | Value |
|---|---|
| `PORT` | `10000` |
| `NODE_ENV` | `production` |
| `ERP_URL` | `http://${{seedpro-erp.RAILWAY_PRIVATE_DOMAIN}}:10000` |
| `STOREFRONT_KEY` | `${{seedpro-erp.STOREFRONT_KEY}}` |

Health check: `/healthz`.

Both build from their `Dockerfile`. There's no `railway.json`: Railway
deprecated that file format (it stops working on 1 January 2027). The health
checks are set on the services themselves.

## Still to do

1. **First login, or bring over the existing data.** The ERP's database
   started empty, so there are no products and no logins yet, and the shop
   answers every order with "no longer sold online". Do one of these:
   - **Keep the existing office data (recommended):** copy the current
     `data/seedpro.db` onto the volume, replacing `/var/data/seedpro.db`. Stop
     the office ERP first, so no orders arrive mid-copy. The existing products,
     orders and logins then just work.
   - **Start fresh:** in Railway, open **seedpro-erp → Variables**, add
     `ADMIN_PASSWORD` (12+ characters, typed straight into Railway), and let it
     redeploy. That creates the CEO login `ceo@seedpro.co.ke`. Sign in, delete
     `ADMIN_PASSWORD`, then add the products in the Products screen with "Show
     on website" ticked and the storefront slug and pack label filled in.

   Don't run `bun run db:seed` or `bun run db:import` against this database:
   - The seed script creates logins with the passwords published in the repository.
   - The importer invents stock levels and sets every cost price to 75% of the
     selling price.

2. **Put the ERP changes into its repository.** The running ERP was uploaded
   from a copy of `seedpro-system` with `deploy/seedpro-system-render.patch`
   applied (the name says Render, but nothing in it is Render-specific). Apply
   the same patch to `seedpro-system`'s `main` branch, or the next upload from
   the unpatched repository will break the deployment. Make that repository
   private too: its seed script contains every account's password.

3. **Merge pull request #1** in `seedpro-ecommerce`. The live shop was uploaded
   from that branch.

4. **Optional: deploy on every push.** Both services were deployed by uploading
   code, so pushes to GitHub don't redeploy them yet. Install Railway's GitHub app
   on both repositories, then in each service's **Settings → Source** connect the
   repository and branch (`main`).

5. **Optional: your own domain.** In **seedpro-shop → Settings → Networking**,
   add e.g. `shop.seedpro.co.ke`, and create the DNS record Railway shows. Leave
   the email (MX) records alone. Share links, the sitemap and canonical links
   follow whichever domain is used.

## Redeploying by hand

With the Railway CLI, signed in and linked to the `seedpro` project:

```sh
# storefront, from this repository
railway up --service seedpro-shop
# ERP, from the seedpro-system repository (with the patch applied)
railway up --service seedpro-erp
```

A deploy of `seedpro-erp` takes it offline for a moment, because a service with
a volume can't run two copies at once. Meanwhile the shop shows its built-in
prices and asks customers to try again or call.

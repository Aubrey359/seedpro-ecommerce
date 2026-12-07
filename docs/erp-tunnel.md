# Connecting the storefront to the SeedPro ERP with Cloudflare Tunnel

The storefront runs on Cloudflare. To show live prices and record orders it calls
two routes on the ERP:

- `GET  /api/public/products`
- `POST /api/public/orders`

This guide makes those two routes, and nothing else on the ERP, reachable by the
storefront, without opening any port on the office network.

```
 Customer ──► Storefront (Cloudflare Worker)
                  │  sends CF-Access-Client-Id / CF-Access-Client-Secret
                  ▼
           https://erp-api.seedpro.co.ke ── Cloudflare Access: only the storefront's
                  │                          service token gets through
                  ▼  (outbound-only tunnel)
           cloudflared on the ERP computer ──► ERP at http://localhost:3001
                                                (only /api/public/* is forwarded)
```

- **Cloudflare Tunnel**: a small program, `cloudflared`, on the ERP computer dials
  *out* to Cloudflare. Nothing on the internet can connect *in* to the office.
- **Cloudflare Access**: anyone who finds `erp-api.seedpro.co.ke` without the
  storefront's secret token is turned away before the request reaches the ERP.
- **Path filter**: the tunnel forwards only `/api/public/...`. The ERP's admin
  screens are never exposed.

> Dashboard menu names below were correct when this was written. Cloudflare
> renames menus from time to time, so if a name doesn't match, look for the
> closest equivalent (for example, "Tunnels" may appear under "Networks" or
> "Connectors").

`erp-api.seedpro.co.ke` is an example subdomain; use your own.

## About the ERP side (seedpro-system)

- The ERP (`seedpro-system`, started with `bun run start`) listens on
  `127.0.0.1:3001`, the local machine only. So **`cloudflared` must be installed
  on the same computer as the ERP**: from any other machine it can't reach it.
  If you change the ERP's `PORT`, use that port in Step 2.
- The storefront uses `GET /api/public/products` and `POST /api/public/orders`.
  `/api/public/health` (product count and shipping settings) is also exposed by
  the path filter; it holds nothing private. Everything else, including the ERP's
  staff screens and its logged-in `/api/*` routes, stays unreachable from the
  internet.
- The ERP's `/api/public/*` routes need no login. Cloudflare Access is what
  keeps strangers out, so don't skip Step 4.
- Shipping is worked out twice: the storefront shows it at checkout, and the ERP
  charges it. Both default to free over KSh 10,000, otherwise KSh 1,000. If you
  change the ERP's `FREE_SHIPPING_AT` or `SHIPPING_FEE`, change
  `src/data/products.ts` in the storefront to match.
- Before exposing anything, set a long random `JWT_SECRET` in the ERP's `.env`,
  and change every account password that `bun run db:seed` created. The seed
  passwords are written in the source code.

---

## Before you start

- [ ] `seedpro.co.ke` is added to a Cloudflare account and its nameservers point
      at Cloudflare. **Copy the email (MX, SPF, DKIM) records across first**, or
      email to `info@seedpro.co.ke` stops working.
- [ ] You can sign in as an administrator on the computer or server that runs
      the ERP, and it stays switched on (sleep disabled). If it's off, the shop
      falls back to its built-in prices and orders fail with "call us".
- [ ] You know the ERP's local address. On the ERP computer, this must return
      JSON:

  ```sh
  curl http://localhost:3001/api/public/products
  ```

- [ ] The office firewall allows **outbound** connections on port **7844**
      (TCP and UDP) and 443. No inbound ports are needed.
- [ ] Cloudflare Zero Trust is enabled on the account (the free plan is enough).
      The first visit to the Zero Trust dashboard asks you to choose a team name.

---

## Step 1: Create the tunnel

1. In the Cloudflare dashboard, open **Zero Trust → Networks → Tunnels**.
2. Choose **Create a tunnel → Cloudflared**, and name it `seedpro-erp`.
3. Pick the ERP computer's operating system. The dashboard shows an install
   command containing a long token. **That token is a password for the tunnel:
   don't email it or paste it into chat.**
   - **Windows**: download and install `cloudflared` from the link shown, then in
     an *Administrator* Command Prompt run the command shown, which looks like:

     ```bat
     cloudflared.exe service install <TOKEN>
     ```

   - **Linux (Ubuntu/Debian)**: run the commands shown, ending with:

     ```sh
     sudo cloudflared service install <TOKEN>
     ```

   This installs `cloudflared` as a service, so it starts again by itself after
   a restart.
4. Back in the dashboard, wait until the connector shows as **Healthy** or
   **Connected**, then continue.

## Step 2: Publish only the ERP's public API

On the tunnel's next screen (or later under the tunnel's **Public hostname** /
**Published application routes** tab), add a route:

| Field     | Value                                  |
|-----------|----------------------------------------|
| Subdomain | `erp-api`                              |
| Domain    | `seedpro.co.ke`                        |
| Path      | `^/api/public/`                        |
| Service   | `HTTP` → `localhost:3001`              |

The path is a regular expression: only requests whose path starts with
`/api/public/` are forwarded. Anything else gets a 404 from Cloudflare and
never reaches the ERP.

If the ERP serves HTTPS locally, choose `HTTPS`, and under the route's TLS
settings turn on **No TLS Verify** only if it uses a self-signed certificate.

**Do not test it in a browser yet.** Until Step 4 the API is open to anyone with
the address, so do Steps 3 and 4 straight away.

## Step 3: Create the storefront's service token

1. Open **Zero Trust → Access → Service credentials → Service Tokens**.
2. Choose **Create Service Token**, and name it `seedpro-storefront`.
3. For duration, choose **Non-expiring**, or a year with a calendar reminder to
   rotate it. When a token expires, ordering stops.
4. Copy the **Client ID** and **Client Secret** into your password manager. The
   secret is shown **only once**.

## Step 4: Lock the hostname behind Cloudflare Access

1. Open **Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Name it `SeedPro ERP API`, and set the public hostname to
   `erp-api.seedpro.co.ke` (leave the path empty so the whole hostname is
   covered).
3. Add **one** policy:
   - Name: `Storefront only`
   - **Action: Service Auth.** This is not "Allow": an Allow policy sends
     the storefront to a login page instead of accepting its token.
   - Include: **Service Token** → `seedpro-storefront`
4. Don't add any other policies. With only this one, people (including you)
   can't open the address in a browser. That's intended.
5. Save.

## Step 5: Point the storefront at the ERP

In this repository:

1. In `wrangler.jsonc`, set the ERP address:

   ```jsonc
   "vars": { "ERP_URL": "https://erp-api.seedpro.co.ke" }
   ```

2. Store the service token as Worker secrets. Each command prompts for the
   value, so it never lands in a file or your shell history:

   ```sh
   npx wrangler secret put CF_ACCESS_CLIENT_ID
   npx wrangler secret put CF_ACCESS_CLIENT_SECRET
   ```

3. Build and deploy:

   ```sh
   bun run build
   npx wrangler deploy
   ```

The Worker sends the two `CF-Access-Client-*` headers on every ERP request
(`src/worker/index.ts`, `erpHeaders`). It never follows redirects from the ERP,
so a misconfigured token can't leak its headers to another host.

## Step 6: Check it

1. **The lock works.** From any computer:

   ```sh
   curl -i https://erp-api.seedpro.co.ke/api/public/products
   ```

   Expect a redirect to a `cloudflareaccess.com` login page, or a 401/403. **If
   you get product JSON, Access is not protecting the hostname: go back to Step 4.**

2. **The admin side is hidden.** `curl -i https://erp-api.seedpro.co.ke/` should
   also be refused (by Access) and never show the ERP.

3. **The storefront gets in.** Open `https://<your shop domain>/api/health`.
   Expect:

   ```json
   { "ok": true, "erp": true, "erpAccessToken": true }
   ```

   Then open `/api/products` on the shop: it should list the ERP's products, not `[]`.

4. **Place one real order** on the live shop and confirm it appears in the ERP
   with the delivery address in its notes. Cancel it in the ERP afterwards.

## If something goes wrong

| What you see | Likely cause |
|---|---|
| Shop shows built-in prices; `/api/products` returns `[]` | Tunnel down (ERP computer off or asleep, or `cloudflared` service stopped), or a token problem. Check the tunnel's status in the dashboard, then the Worker logs. |
| Worker log: "ERP request was redirected… check the service token" | The secrets are wrong or missing, or the policy action is Allow instead of **Service Auth**. |
| Worker log: "ERP refused the storefront" | The token expired or was revoked, or isn't included in the policy. |
| Tunnel shows **Down** | Outbound port 7844 is blocked by the office firewall, or the service isn't running. Restart it: Windows `services.msc` → Cloudflared; Linux `sudo systemctl restart cloudflared`. |
| 502 from Cloudflare | The tunnel is up, but the ERP isn't answering on `localhost:3001`. |

**Rotating the token:** create a new service token, add it to the Access policy,
run the two `wrangler secret put` commands with the new values, deploy, then
delete the old token.

**Turning it off quickly:** delete the route from Step 2, or stop the
`cloudflared` service. The shop keeps working with built-in prices, and orders
show the "call us" message.

**For more reliability later:** install `cloudflared` with the same tunnel token
on a second always-on machine that can reach the ERP. Cloudflare uses whichever
connector is up.

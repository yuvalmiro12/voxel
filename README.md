# pixel2plastic

> AI-powered 3D printing service. Upload a photo, get a printed object.

## Quick Start

```bash
npm install
cp .env.local.example .env.local  # fill in keys as needed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

All third-party integrations are gated behind environment variables. By default everything runs in **mock mode** — no API keys required, no backend needed.

| Integration | Env Flag | Purpose |
|---|---|---|
| Convex | `NEXT_PUBLIC_CONVEX_ENABLED` | Database + file storage + server functions |
| Clerk | `NEXT_PUBLIC_CLERK_ENABLED` | Authentication (bridged into Convex) |
| InstantMesh | `NEXT_PUBLIC_INSTANTMESH_ENABLED` | AI image-to-3D generation (Modal GPU worker, Apache-2.0) |
| Cardcom | `NEXT_PUBLIC_CARDCOM_ENABLED` | Payments + subscriptions (Israeli LowProfile v11) |
| Resend | `NEXT_PUBLIC_RESEND_ENABLED` | Transactional email |

How the seam works:

- **`lib/api.ts`** is the client-facing facade. When a flag is on it `fetch`es a server Route Handler; when off it runs the original client-side mock. It never imports server-only code.
- **Route Handlers** (`app/api/*`) do the real work server-side and persist to Convex.
- **`lib/integrations/<name>.ts`** wraps each external service with a mock fallback.
- **`lib/convex/server.ts`** calls Convex from the server using `makeFunctionReference` (string-keyed), so the app builds before `npx convex dev` has generated any types.
- **`convex/`** holds the schema + functions; it's excluded from the Next TypeScript build and owned by the Convex toolchain.

## Project Structure

```
app/
  page.tsx                   - Landing page
  studio/                    - Main app — upload, generate, edit, order
  pricing/  account/  library/
  order/[orderId]/           - Order confirmation
  ConvexClientProvider.tsx   - Clerk + Convex providers (conditional)
  api/
    generate/route.ts        - POST: generate / regenerate (Tripo) + persist
    orders/route.ts          - POST: print / download / claim orders
    subscribe/route.ts       - POST: Cardcom subscription checkout; DELETE: cancel
    webhooks/cardcom/route.ts - Cardcom payment webhook
convex/
  schema.ts                  - Database schema
  auth.config.ts             - Clerk → Convex JWT bridge
  users / models / orders / subscriptions / downloads / files .ts
lib/
  api.ts                     - Client API facade (mock-aware)
  env.ts                     - Type-safe env vars
  convex/server.ts           - Server-side Convex caller (Clerk-token aware)
  integrations/              - convex, tripo, cardcom, email
  mock/  store/              - Mock data + Zustand stores
middleware.ts                - Clerk middleware (guarded; protects /account)
messages/  he.json, en.json  - i18n strings
```

## Going live ("final connect")

Everything below is gated — the app runs fully in mock mode until you do these.

### 1. Convex (Database + Storage)
1. `npx convex dev` — logs in, provisions a deployment, writes `NEXT_PUBLIC_CONVEX_URL` into `.env.local`, and generates `convex/_generated/`.
2. In the Convex dashboard → Settings → Environment Variables, set:
   - `CLERK_JWT_ISSUER_DOMAIN` (see Clerk below)
   - `WEBHOOK_SECRET` (any strong random string; must match the value in `.env.local`)
3. Set `NEXT_PUBLIC_CONVEX_ENABLED=true`.

### 2. Clerk (Auth)
1. Create an app at [dashboard.clerk.com](https://dashboard.clerk.com).
2. Create a **JWT template named exactly `convex`**; copy its Issuer URL.
3. In `.env.local` set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_JWT_ISSUER_DOMAIN`, and `NEXT_PUBLIC_CLERK_ENABLED=true`.
4. Add Clerk's `<SignIn/>`/`<SignUp/>` pages and call `getOrCreateProfile` once after first login (see Out of scope).

### 3. Cardcom (Payments)
1. From your Cardcom terminal dashboard, set `CARDCOM_TERMINAL_NUMBER`, `CARDCOM_API_NAME`, `CARDCOM_API_PASSWORD`.
2. Set `WEBHOOK_SECRET` in `.env.local` (same value as the Convex env var above).
3. Set `NEXT_PUBLIC_CARDCOM_ENABLED=true`. The webhook endpoint is `/api/webhooks/cardcom`.

### 4. InstantMesh (3D generation) / Resend

**InstantMesh** runs as a serverless GPU worker on Modal (Apache-2.0, ~$0.01–0.05/run):

```bash
pip install modal
modal deploy modal_worker/app.py   # prints the endpoint URL
```

Set in `.env.local`:
```
NEXT_PUBLIC_INSTANTMESH_ENABLED=true
INSTANTMESH_ENDPOINT_URL=https://<your-app>--instantmesh-pixel2plastic-instantmeshworker-generate.modal.run
INSTANTMESH_TOKEN=<modal-token>   # optional, only if endpoint is private
```

First deploy builds the container and downloads ~4 GB of weights (~10 min).
Subsequent cold-starts load from the cached Modal Volume (~60 s).
Warm requests complete in ~10 s.

- Resend: verify a domain, set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_RESEND_ENABLED=true`.

## Out of scope (next steps after connecting)

- Swap the Zustand stores (`library`, `subscription`) for live Convex `useQuery` hooks (available once `convex/_generated/` exists).
- Wire Clerk `<SignIn/>`/`<UserButton/>` UI and call `getOrCreateProfile` post-login.
- Switch `PricingTiers` to call `api.subscribe(tier)` and redirect to `checkoutUrl` (currently it uses the mock subscription store).
- Real recurring-billing cron for Cardcom subscription renewals (the token is stored on first charge).

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # lint
npx convex dev   # run/sync the Convex backend (after step 1 above)
```

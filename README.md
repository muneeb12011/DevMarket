# DevMarket

> A full-stack marketplace where developers buy and sell digital products — SaaS boilerplates, UI kits, scripts, templates, and APIs.

![Stack](https://img.shields.io/badge/Node.js-24-green) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue) ![React](https://img.shields.io/badge/React-19-61dafb) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791) ![Clerk](https://img.shields.io/badge/Auth-Clerk-6c47ff)

---

## Quick Start

```powershell
# 1. Install dependencies
pnpm install

# 2. Approve build scripts
pnpm approve-builds

# 3. Create env files (see Environment Variables below)

# 4. Push DB schema
pnpm --filter @workspace/db run push

# 5. Seed demo data
pnpm --filter @workspace/db run seed

# 6. Run both servers (in separate terminals)
pnpm --filter @workspace/api-server run dev   # → http://localhost:8080
pnpm --filter @workspace/devmarket run dev    # → http://localhost:19417
```

---

## Dev Commands

| Command                                         | Description                                          |
| ----------------------------------------------- | ---------------------------------------------------- |
| `pnpm --filter @workspace/api-server run dev`   | Run API server (port 8080)                           |
| `pnpm --filter @workspace/devmarket run dev`    | Run frontend (port 19417)                            |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks + Zod schemas from OpenAPI spec |
| `pnpm --filter @workspace/db run push`          | Push DB schema changes                               |
| `pnpm --filter @workspace/db run seed`          | Seed demo data                                       |
| `pnpm run typecheck`                            | Full typecheck across all packages                   |
| `pnpm run build`                                | Typecheck + build all packages                       |

---

## Environment Variables

### `artifacts/api-server/.env`

```env
PORT=8080
SESSION_SECRET=any-random-string
DATABASE_URL=postgresql://postgres:password@localhost:5432/devmarket
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...        # optional — graceful 503 if missing
```

### `artifacts/devmarket/.env`

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_CLERK_PROXY_URL=                # leave empty for local dev
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_... # optional
```

### `lib/db/.env`

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/devmarket
```

---

## Stack

| Layer       | Technology                                                       |
| ----------- | ---------------------------------------------------------------- |
| Runtime     | Node.js 24, TypeScript 5.9                                       |
| Frontend    | React 19, Vite 7, wouter, TanStack Query, shadcn/ui, Tailwind v4 |
| Backend     | Express 5, Clerk auth middleware                                 |
| Database    | PostgreSQL 18, Drizzle ORM                                       |
| Validation  | Zod v4, drizzle-zod                                              |
| Auth        | Clerk (Google, GitHub, email — no phone/SMS)                     |
| API Codegen | Orval (from OpenAPI spec)                                        |
| Build       | esbuild (CJS bundle)                                             |
| Monorepo    | pnpm workspaces                                                  |

---

## Project Structure

```
DevMarket/
├── artifacts/
│   ├── api-server/          # Express backend
│   │   ├── src/
│   │   │   ├── routes/      # All route handlers
│   │   │   ├── middlewares/ # requireAuth, clerkProxy
│   │   │   └── lib/         # logger, utilities
│   │   └── build.mjs        # esbuild config
│   └── devmarket/           # React frontend
│       └── src/
│           ├── pages/       # All page components
│           ├── components/  # shadcn/ui + custom components
│           └── index.css    # Global styles + theme variables
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml     # ⚠️ Source of truth for all API contracts
│   ├── api-client-react/
│   │   └── src/generated/   # Generated React Query hooks
│   ├── api-zod/
│   │   └── src/generated/   # Generated Zod schemas
│   └── db/
│       └── src/schema/      # ⚠️ Drizzle ORM tables (source of truth for DB)
│           ├── user_profiles.ts
│           ├── products.ts
│           ├── orders.ts
│           ├── credits.ts
│           ├── sellers.ts
│           ├── reviews.ts
│           ├── categories.ts
│           └── activity.ts
└── scripts/
```

---

## Architecture Decisions

### Contract-first API

OpenAPI spec → codegen → typed React Query hooks + Zod validation on the server. **Never write fetch calls by hand.** Always update `lib/api-spec/openapi.yaml` first, run codegen, then implement backend + frontend.

### Escrow model

Credits are held in escrow when a buyer purchases a product. The flow is:

1. Buyer purchases → credits deducted, held in escrow (`escrowStatus: held`)
2. Seller delivers download URL → (`escrowStatus: delivered`)
3. Buyer confirms receipt → escrow released to seller (`escrowStatus: released`)
4. Auto-release after 14 days if buyer doesn't respond
5. Buyer can raise a dispute before escrow is released (`escrowStatus: disputed`)

### Credits tied to `clerkUserId`

Credit balances are keyed by Clerk user ID — not email — so they survive email changes and are fully auth-protected.

### Role assignment is one-time

Once a user picks Buyer or Seller the role is locked. This simplifies permission logic across the entire app.

### Clerk auth via proxy

In production, Clerk runs through the `/clerk` proxy path so Clerk JS can make requests through the same domain. This enables OAuth social sign-in without CORS issues. Disabled in local dev automatically.

### Stripe is optional

All Stripe routes return `503` when `STRIPE_SECRET_KEY` is not set. The billing UI shows a graceful fallback. No crashes.

### WouterRouter wraps ClerkProvider

ClerkProvider's `routerPush`/`routerReplace` need `useLocation` from wouter, so the router must be the outermost wrapper.

---

## Features

- **Marketing homepage** — public landing page with stats, featured products, top sellers
- **Clerk auth** — sign in / sign up with Google, GitHub, or email; no phone/SMS
- **Role selection** — post-login page to pick Buyer or Seller (one-time, permanent)
- **Marketplace** — browse by category, trending, and featured; product detail with reviews
- **Escrow purchase system** — secure credit-based purchases with full escrow workflow
- **Dispute system** — buyers can raise disputes before escrow is released
- **Seller dashboard** — revenue stats, recent sales, product management
- **Sell product** — form for sellers to list new digital products
- **Orders** — buyers see purchases; sellers see sales with full delivery workflow
- **Credits** — buy and manage credits (tied to account, never expire)
- **Settings** — profile, appearance (dark/light/system theme), billing, security
- **Privacy policy** — static page

---

## Deployment (Vercel)

### Frontend (`artifacts/devmarket`)

1. Connect GitHub repo to Vercel
2. Set root directory to `artifacts/devmarket`
3. Framework preset: Vite
4. Add env vars: `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PROXY_URL`, etc.

### API Server (`artifacts/api-server`)

1. Create a separate Vercel project
2. Set root directory to `artifacts/api-server`
3. Add env vars: `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, etc.

---

## Gotchas

> **Always run codegen after any OpenAPI spec change** before touching frontend or backend code that uses the generated types.

> **Always run `db push`** after any schema changes to apply them to the database.

> **PowerShell users:** use `cross-env` for environment variables in npm scripts, not `export`.

> **Clerk "development keys" warning** in the browser console is expected and normal in dev mode.

> **Do NOT add `server.proxy` to Vite config in production** — the Vite proxy in `vite.config.ts` is for local development only.

> **Do NOT use phone/SMS auth** in Clerk settings — it is not supported in this app.

---

## Author

Built by [Muneeb](https://github.com/muneeb12011) · [Portfolio](https://muneeb-portfolio-topaz.vercel.app)

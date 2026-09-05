# ScaleVault

A diecast & collectible car storefront for the Indian market — Next.js
(App Router), Supabase (database/auth/storage), Razorpay (payments).

**Live:** https://scalevault-ten.vercel.app

## Start here

- [PROJECT.md](PROJECT.md) — current state: what's deployed, what's
  configured, what's still open.
- [DEPLOYMENT.md](DEPLOYMENT.md) — setting this up from zero (new
  Supabase project, GitHub, Vercel).
- [docs/MANAGING_LISTINGS.md](docs/MANAGING_LISTINGS.md) — day-to-day:
  adding/editing products, brands, categories, getting admin access.
- [docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md) — turning on real
  payments.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll need a
`.env.local` with Supabase credentials — see PROJECT.md for which
variables and DEPLOYMENT.md for where to get them.

## Stack

- Next.js App Router + Turbopack — note `AGENTS.md`, which points at
  `node_modules/next/dist/docs/` for this pinned version's actual API
  before assuming anything from training data.
- Supabase: Postgres + RLS, auth, storage (`supabase/schema.sql`,
  `supabase/seed.sql`).
- Razorpay for checkout (`src/app/checkout`, `src/app/api/checkout`,
  `src/app/api/razorpay/webhook`).
- Tailwind v4 design tokens in `src/app/globals.css`; typography is
  Instrument Serif + Archivo + IBM Plex Mono.

# ScaleVault — Project Context

A diecast & collectible car storefront for the Indian market. Next.js
(App Router) + Supabase (DB/auth/storage) + Razorpay (payments).

This file is the "where things actually stand" doc — update it as state
changes. For first-time setup from zero, see [DEPLOYMENT.md](DEPLOYMENT.md).
For day-to-day catalog edits, see [docs/MANAGING_LISTINGS.md](docs/MANAGING_LISTINGS.md).
For turning on real payments, see [docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md).

## Live infrastructure

| Service | Where | Notes |
|---|---|---|
| **Site** | https://scalevault-ten.vercel.app | Vercel project `scalevault`, team `prakhargupta07's projects` (Hobby/free plan) |
| **Source** | https://github.com/PrakharGupta07/scalevault | Public repo, `main` branch auto-deploys to Vercel on push |
| **Database** | Supabase project `PrakharGupta07's Project` (`qbqlgwywlndogtrdddls`), org "Prakhar's Org", free tier | Schema + seed already applied — see below |
| **Payments** | Razorpay | **Not configured yet** — keys are blank, checkout will fail until set up |
| **Analytics** | GA4 | Not configured yet (optional) |

Free-tier Supabase projects pause after a period of inactivity and take
~1–2 minutes to wake back up on the next request — if the live site looks
broken/empty right after a quiet spell, that's usually why. Give it a
minute and reload.

## Database state

`supabase/schema.sql` and `supabase/seed.sql` have both been run against
the live project. Current data is the **placeholder catalog**: 5 fictional
brands, 5 categories, 17 cars (see `supabase/seed.sql` for the full list).
Replace this with real inventory via the admin panel — see
[docs/MANAGING_LISTINGS.md](docs/MANAGING_LISTINGS.md).

No admin user has been promoted yet in this environment. To get into
`/admin`: sign up at `/signup` with your real email, then in the Supabase
dashboard → Table Editor → `profiles`, change that row's `role` from
`customer` to `admin`.

## Environment variables

Set in Vercel (Project → Settings → Environment Variables) and mirrored
locally in `.env.local` (gitignored, never committed):

| Variable | Status |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ set |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ set |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ⬜ not set |
| `RAZORPAY_KEY_SECRET` | ⬜ not set |
| `RAZORPAY_WEBHOOK_SECRET` | ⬜ not set |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ⬜ not set |

## Design system

Redesigned from an initial dark/gold theme to a light "editorial luxury"
look, based on a Claude Design mockup drawing on Indian D2C competitors.

- **Fonts**: Instrument Serif (headlines, `font-display`/`font-serif`),
  Archivo (body, `font-sans`), IBM Plex Mono (nav/labels/prices/buttons,
  `font-mono`) — loaded in `src/app/layout.tsx`.
- **Palette**: cream background, near-black foreground, bronze accent
  (`#7b6142`) — tokens in `src/app/globals.css` (`:root` custom properties,
  mapped through Tailwind's `@theme inline`).
- **Placeholder art**: `src/components/ui/ProductArt.tsx` renders a
  diagonal-hatch swatch with a mono "shot brief" caption in place of real
  photography, until a product's `images[0]` is set via the admin panel.
- **Motion**: `src/components/motion/MotionController.tsx` drives
  scroll-reveal (`data-reveal` → `.is-in`, see `globals.css`) via a single
  page-wide `IntersectionObserver`. `src/components/motion/DragRail.tsx`
  makes a horizontal scroll container mouse-draggable (used for "The
  Showroom" and "Sits well beside" rails).

## Stack notes

- Next.js App Router, Turbopack. `AGENTS.md`/`CLAUDE.md` note this repo
  pins a newer Next.js than most training data — check
  `node_modules/next/dist/docs/` before assuming an API.
- Supabase: RLS-enforced tables (`profiles`, `brands`, `categories`,
  `products`, `customer_addresses`, `orders`, `order_items`), an
  `is_admin()` helper used in policies, and a `product-images` storage
  bucket. Full schema in `supabase/schema.sql`.
- Cart is client-side only (`src/context/CartContext.tsx`, persisted to
  `localStorage`) until checkout, where an order is created server-side.

## Open TODOs

- [ ] Configure Razorpay and go live with real payments — [docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md)
- [ ] Promote a real admin account (see above)
- [ ] Replace the 17 placeholder products with real inventory + real photos
- [ ] Fill in real business details on `/policies/*` and `/contact` (search for `[Your ...]` placeholders)
- [ ] Optional: connect a custom domain in Vercel, set up GA4

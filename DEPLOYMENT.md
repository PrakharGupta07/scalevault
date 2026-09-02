# ScaleVault — Deployment Guide

This app is built to run **entirely on free tiers**: Vercel (hosting) +
Supabase (database, auth, storage). The only real costs are optional — a
custom domain, and Razorpay's per-transaction fee once you accept live
payments.

---

## 1. Set up the database (one-time)

You already created a Supabase project. Now run the schema:

1. Open your project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Go to **SQL Editor → New query**.
3. Open [`supabase/schema.sql`](supabase/schema.sql) in this repo, copy its
   entire contents, paste into the SQL Editor, and click **Run**.
4. Open [`supabase/seed.sql`](supabase/seed.sql), copy its contents into a
   **new query**, and click **Run**. This loads the placeholder catalog
   (5 fictional brands, 5 categories, 18 cars) so the site isn't empty.
5. Go to **Storage** in the sidebar and confirm a `product-images` bucket
   exists (the schema script creates it automatically).

### Create your admin account

1. Run the app locally (`npm run dev`) and sign up for a normal customer
   account at `/signup` using your own email.
2. In Supabase, go to **Table Editor → profiles**, find the row with your
   user id, and change its `role` column from `customer` to `admin`.
   (Your user id is also visible under **Authentication → Users**.)
3. Log in at `/admin/login` with the same email/password — you now have
   full access to manage products, orders, brands, and categories.

---

## 2. Set up Razorpay

1. Sign up at [razorpay.com](https://razorpay.com) (free).
2. In **Settings → API Keys**, generate a **Test Mode** key pair first.
3. Add them to `.env.local` (and later to Vercel's env vars):
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=your_test_secret
   ```
4. Test a full checkout locally using [Razorpay's test cards](https://razorpay.com/docs/payments/payments/test-card-upi-details/).
5. **Webhook (recommended before going live):** in Razorpay Dashboard →
   **Webhooks**, add an endpoint pointing to
   `https://your-domain.com/api/razorpay/webhook`, subscribe to the
   `payment.captured` event, and copy the generated webhook secret into:
   ```
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```
   This is a safety net that confirms payment even if a customer closes
   their browser right after paying.

### Razorpay activation (going live) requirements

Razorpay requires these before approving live payments — all already built
into the site:

- Terms of Service → `/policies/terms`
- Privacy Policy → `/policies/privacy`
- Shipping & Refund Policy → `/policies/shipping-returns`
- Contact Us → `/contact`
- About Us → `/about`

**Before submitting for Razorpay activation**, edit the bracketed
placeholders in these pages (business address, phone number, GSTIN if
registered) with your real details — search the `src/app/policies` and
`src/app/contact` files for `[Your ...]` placeholders.

Once approved, switch `.env.local` (and Vercel) to your **Live Mode** keys
(`rzp_live_...`).

---

## 3. Set up Google Analytics (GA4)

1. Go to [analytics.google.com](https://analytics.google.com), create an
   account and a GA4 property for your site.
2. Copy the **Measurement ID** (starts with `G-`).
3. Add it to `.env.local` / Vercel:
   ```
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
4. The site already sends `add_to_cart`, `begin_checkout`, and `purchase`
   events in the standard GA4 e-commerce format — no extra setup needed.

---

## 4. Push to GitHub

```bash
git init
git add .
git commit -m "Initial ScaleVault build"
```

Create a new repository on GitHub, then:

```bash
git remote add origin https://github.com/<your-username>/scalevault.git
git branch -M main
git push -u origin main
```

`.env.local` is already gitignored — your keys will never be committed.

---

## 5. Deploy to Vercel (free)

1. Go to [vercel.com](https://vercel.com), sign up with your GitHub account.
2. Click **Add New → Project**, select your `scalevault` repo.
3. In **Environment Variables**, add every key from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID`
4. Click **Deploy**. Vercel builds and hosts the site for free on a
   `your-project.vercel.app` URL — this is enough to go fully public with
   no cost.
5. Update your Razorpay webhook URL and any hardcoded links to your final
   domain once deployed.

### Custom domain (optional, paid)

Vercel's free `.vercel.app` subdomain works forever at no cost. If you
want your own domain (e.g. `scalevault.in`):

1. Buy a domain from any registrar (₹500–₹1000/year for a `.in` domain is
   typical).
2. In your Vercel project → **Settings → Domains**, add it and follow the
   DNS instructions (usually just adding a CNAME/A record at your
   registrar). Vercel issues a free SSL certificate automatically.

---

## 6. Post-launch checklist

- [ ] Ran `schema.sql` and `seed.sql` in Supabase
- [ ] Promoted your account to `admin` and confirmed `/admin` login works
- [ ] Replaced placeholder brands/products with real inventory via `/admin`
- [ ] Filled in real business details on the policy pages
- [ ] Tested a full order end-to-end in Razorpay test mode
- [ ] Applied for Razorpay live activation, then switched to live keys
- [ ] Confirmed the Razorpay webhook is receiving `payment.captured` events
- [ ] Added the GA4 Measurement ID and confirmed events in GA4 DebugView
- [ ] (Optional) Connected a custom domain

---

## Ongoing costs at this scale

| Service | Free tier covers |
|---|---|
| Vercel | Hosting + serverless functions, generous for a small store |
| Supabase | 500MB database, 1GB file storage, 50k monthly active auth users |
| Razorpay | No monthly fee — ~2% per transaction only |
| Google Analytics | Free, no limit relevant to this scale |

You'll only start paying if the store outgrows these limits — which, for a
small-to-mid diecast shop, is a good problem to have.

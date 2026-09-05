# Managing listings (products, brands, categories)

Everything below happens through the admin panel — no code changes or
redeploys needed to add, edit, or remove a listing.

## 1. Get admin access

The admin panel is gated by a `role` column on your Supabase `profiles`
row — signing up alone doesn't grant it.

1. Go to `/signup` on the live site and create an account with your real
   email (this is separate from your Supabase *dashboard* login).
2. Verify that account (see the note on email verification below if the
   link doesn't work).
3. In the [Supabase dashboard](https://supabase.com/dashboard) → your
   project → **Table Editor → profiles**, find the row matching your
   user (cross-check the id under **Authentication → Users** if there
   are several), and change `role` from `customer` to `admin`.
4. Go to `/admin/login` on the live site and sign in with that same
   email/password. You're now in the admin panel.

## 2. Add a product

`/admin/products/new`:

- **Name / Slug** — slug auto-generates from the name if left blank
  (this becomes the product's URL: `/product/<slug>`).
- **Brand / Category / Scale** — pick from what already exists. To add a
  *new* brand or category first, see below.
- **Description** — the plain factual blurb shown under "Why it matters"
  on the product page.
- **Story Blurb** — the short italic pull-quote line (shown on cards, the
  homepage Showroom rail, and the product page) — this is the "reason it
  matters" copy, keep it to one punchy sentence.
- **Price / Compare-at Price** — compare-at shows as a struck-through
  higher price next to the real one; leave blank if there's no discount.
- **Stock Qty** — going to `0` doesn't auto-hide the listing; also set
  **Status** to `Sold Out` (or `Draft` to unpublish without deleting).
- **Images** — upload directly; files go to the `product-images` bucket
  in Supabase Storage and the public URL is filled in automatically. The
  **first** image uploaded is the one used everywhere (cards, hero,
  gallery) — reorder isn't built in the UI, so re-upload in the order you
  want if it matters, or edit the `images` array directly in Supabase's
  Table Editor for fine control.
- Until real photos are uploaded, listings show the diagonal-hatch
  placeholder (`src/components/ui/ProductArt.tsx`) instead of a broken
  image — nothing to configure, it's automatic based on whether `images`
  is empty.
- **Featured** — surfaces the product in the homepage "Featured Stories"
  panels and "The Vault" section. Keep this to a handful of products; it's
  meant to be a curated short list, not everything.
- **Limited Edition** — adds the "Limited" badge on cards.
- **Status** — must be `Active` to show up anywhere on the storefront
  (shop grid, homepage, search). `Draft` = hidden, `Sold Out` = shown but
  not purchasable.

## 3. Edit or remove a product

`/admin/products` lists everything — click through to edit. There's no
in-UI delete; to remove a listing, either set its status to `Draft` (safe,
reversible) or delete the row directly in Supabase Table Editor →
`products` (permanent — note `order_items` references products by id, so
deleting a product that's in past orders will null out that reference
rather than break the order, per the schema's `on delete set null`).

## 4. Add a brand or category

`/admin/brands` and `/admin/categories` — same idea: name, slug (auto),
and for brands a tagline/description/accent color (used to tint that
brand's badge and placeholder art) and optionally a logo URL.

## 5. Orders

`/admin/orders` — view and manage order status as they come in
(`pending_payment` → `paid` → `processing` → `shipped` → `delivered`, or
`cancelled`/`refund_requested`/`refunded`). Payment status updates itself
automatically via Razorpay once that's wired up — see
[docs/RAZORPAY_SETUP.md](../docs/RAZORPAY_SETUP.md).

## Bulk edits / direct database access

For anything the admin UI doesn't cover (bulk price changes, reordering
image arrays, correcting a batch of typos), Supabase's **Table Editor**
or **SQL Editor** work directly against the same tables — the admin panel
has no special access the dashboard doesn't. `supabase/schema.sql` and
`supabase/seed.sql` document the exact shape of every table.

## A note on email verification

If sign-up verification emails aren't arriving reliably: Supabase's
built-in email sending (used by default) is rate-limited and not meant
for production — it commonly fails silently or gets flagged as spam once
you're testing from more than one device/inbox. Two things to check:

1. **Supabase dashboard → Authentication → URL Configuration** — make
   sure **Site URL** is set to `https://scalevault-ten.vercel.app` (not
   `localhost`) and that URL is also listed under **Redirect URLs**.
   If Site URL is still `localhost:3000`, verification links generated
   for a signup made on the live site will try to redirect to
   `localhost` — which only resolves on whichever machine is running the
   dev server, explaining "works on this laptop, not elsewhere."
2. For anything beyond light testing, connect a real transactional email
   provider (Supabase dashboard → **Authentication → Emails → SMTP
   Settings** — Resend, Postmark, and SES are common choices) instead of
   relying on Supabase's default sender.

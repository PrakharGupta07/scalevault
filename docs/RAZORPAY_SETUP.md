# Path to live payments (Razorpay)

The checkout flow, order creation, and payment verification are already
built (`src/app/checkout/page.tsx`, `src/app/api/checkout/create-order`,
`src/app/api/checkout/verify-payment`, `src/app/api/razorpay/webhook`).
What's missing is Razorpay's own account setup and three keys. Nothing in
this repo needs to change — you're wiring up a service, not writing code.

## 1. Create a Razorpay account and get test keys

1. Sign up at [razorpay.com](https://razorpay.com) (free).
2. Dashboard → **Settings → API Keys** → generate a **Test Mode** key pair.
3. Add to your local `.env.local` (for testing on `localhost:3000`):
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=your_test_secret
   ```
4. Restart `npm run dev`, add something to cart, and check out using
   [Razorpay's test cards](https://razorpay.com/docs/payments/payments/test-card-upi-details/).
   Confirm the order lands in `/admin/orders` with status `paid`.

## 2. Set up the webhook (do this before going live)

The webhook is a safety net: it confirms payment server-to-server even if
a customer closes their browser right after paying, so an order doesn't
get stuck as `pending_payment` forever.

1. Razorpay Dashboard → **Account & Settings → Webhooks → Add New Webhook**.
2. URL: `https://scalevault-ten.vercel.app/api/razorpay/webhook`
   (swap in your custom domain later if you connect one).
3. Active events: `payment.captured`.
4. Copy the generated **webhook secret**.

## 3. Add the keys to Vercel

Vercel Project → **Settings → Environment Variables** → add all three
(test keys first, to verify end-to-end on the live URL before going live):

- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

Redeploy (Vercel → Deployments → ⋯ on the latest → Redeploy) so the new
env vars take effect — they don't apply retroactively to a build that
already ran.

## 4. Apply for Razorpay live activation

Razorpay requires these before approving real (non-test) payments — all
already live on the site:

- Terms of Service → `/policies/terms`
- Privacy Policy → `/policies/privacy`
- Shipping & Refund Policy → `/policies/shipping-returns`
- Contact Us → `/contact`
- About Us → `/about`

**Before submitting**, edit the bracketed placeholders on those pages
(business address, phone, GSTIN if registered) — search
`src/app/policies` and `src/app/contact` for `[Your ...]`.

Submit for activation from the Razorpay dashboard. This is a manual
review on their end (usually a few business days).

## 5. Go live

Once Razorpay approves:

1. Generate **Live Mode** keys in Razorpay (Settings → API Keys).
2. Replace the three Vercel env vars with the `rzp_live_...` values.
3. Add a *second* webhook pointed at the same URL, this time selecting it
   under Live Mode in the Razorpay dashboard (test and live webhooks are
   separate) — copy its secret into `RAZORPAY_WEBHOOK_SECRET`.
4. Redeploy.
5. Place one real small-value order yourself to confirm the full loop
   (payment → webhook → order status → confirmation email/page) before
   announcing you're open.

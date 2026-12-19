# Install as an app and drop alerts

## Install as an app (live once deployed)

ScaleVault is an installable web app (PWA). Nothing to set up.

- **Android / Chrome / Edge:** on a phone, an "Install app" card appears after
  the first visit. It can also be installed from the browser menu.
- **iPhone / iPad (Safari):** there is no install prompt on iOS, so the card
  explains: Share → Add to Home Screen.
- **Desktop Chrome / Edge:** the install icon appears in the address bar.

Files: `src/app/manifest.ts`, `public/sw.js`, `public/icons/*`,
`src/components/pwa/PwaController.tsx`, `src/app/offline/page.tsx`.

The service worker never caches pages or API calls, so prices and stock are
always live. It caches only fingerprinted build files and icons, and shows
`/offline` when there is no connection.

## Drop alerts (push notifications)

Feasible on every major platform, with one limit:

| Platform | Works? |
|---|---|
| Android (Chrome, Edge, Samsung, Firefox) | Yes, in the browser or installed |
| Desktop (Chrome, Edge, Firefox, Safari 16+) | Yes |
| iPhone / iPad | Only iOS 16.4+, and only after Add to Home Screen |

The code is in place but stays hidden until keys are set:

1. Generate keys (run locally, keep the private key secret):
   `npx web-push generate-vapid-keys`
2. In Vercel → Settings → Environment Variables add:
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = public key
   - `VAPID_PRIVATE_KEY` = private key
   - `VAPID_SUBJECT` = `mailto:` + the shop's contact email
3. Run `supabase/migrations/20261219_push_subscriptions.sql` in the Supabase
   SQL editor.
4. Redeploy. "Get drop alerts" appears in the footer; send alerts from
   **Admin → Drop alerts**.

Pieces: `src/components/pwa/PushOptIn.tsx`, `src/app/api/push/subscribe`,
`src/app/api/push/send` (admin only), `src/lib/push.ts`.

Good uses: a new drop, a restock of a sold-out model, the Christmas order
cut-off. Keep it to a few a month.

## Christmas edition

Switches on automatically from 1 December to 6 January (India time).

- `NEXT_PUBLIC_SEASON` = `auto` (default), `christmas` or `standard`
- `NEXT_PUBLIC_XMAS_CUTOFF` = last order date shown in the red bar
  (default "20 December")
- Preview any time with `?season=christmas` or `?season=standard`;
  `?season=auto` clears the preview.

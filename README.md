# Agritech

Nigeria's palm oil marketplace. Verified farmers and mills sell palm oil and palm
fruit (FFB); traders, refiners, mill owners and soap makers browse, compare and
order. Every order is paid into escrow and released when the buyer confirms
delivery. Cassava, maize and rice are shown as "coming soon".

Next.js 15 (App Router, server actions) · TypeScript · Tailwind v4 · Framer Motion · Prisma.

## Run it

    npm install
    cp .env.example .env        # then set AUTH_SECRET and PREVIEW_KEY
    npm run db:push             # create the database
    npm run db:seed             # optional demo sellers, listings, buyer and admin
    npm run dev                 # http://localhost:3000

## Waitlist stage: the market is hidden

The public only sees the landing page (`/`) with the waitlist and contact forms.
Every other route redirects to `/#join` until launch.

- Team / pilot access: open `/preview?key=<PREVIEW_KEY>` once in a browser.
  `/preview?off` removes it. The landing page then shows an "Open app" link.
- Launch: set `MARKET_PUBLIC="true"` and restart.

## Demo accounts (after `db:seed`)

Sign-in is by phone number with a one-time code. With `NOTIFY_PROVIDER="console"`
the code is printed in the server log, and in `npm run dev` it is also shown on the
sign-in screen.

| Role | Phone |
| --- | --- |
| Admin | 08000000000 |
| Buyer (soap maker) | 08030000100 |
| Seller (mill, verified) | 08030000001 |
| Seller (farmer, awaiting approval) | 08030000009 |

Any number listed in `ADMIN_PHONES` becomes an admin when it signs in.

## Features and where they live

| Feature | Route | Code |
| --- | --- | --- |
| Phone + OTP sign-in, sessions | `/login`, `/onboarding` | `lib/auth.ts` |
| Seller verification (CAC, ID upload, location, admin approval) | `/sell/verify`, `/admin/sellers` | `app/(app)/sell/verify`, `lib/uploads.ts` |
| Listings: create, edit, pause, mark sold, quality details | `/sell/listings` | `app/(app)/sell/listings` |
| Browse, search, filters (product, state, price, volume, grade, FFA), compare | `/market`, `/market/compare` | `app/(app)/market` |
| Enquiries (in-app chat, phone numbers and emails hidden) | `/messages` | `app/(app)/messages` |
| Order requests, escrow payment, status timeline | `/orders` | `lib/orders.ts`, `lib/payments.ts` |
| SMS + WhatsApp + in-app notifications | `/notifications` | `lib/notify.ts` |
| Ratings and reviews after completed trades | order page | `app/(app)/orders/actions.ts` |
| Admin: approve sellers, listings, orders, disputes, waitlist | `/admin` | `app/(app)/admin` |
| Waitlist and contact forms | `/#join` | `app/actions.ts` |

### Order lifecycle

`REQUESTED → ACCEPTED → FUNDED (escrow held) → DISPATCHED → COMPLETED (escrow released)`

Other states: `DECLINED`, `CANCELLED`, `DISPUTED`, `REFUNDED`. Stock leaves the listing
when the buyer pays into escrow and goes back if the order is refunded. Every change is
written to the order timeline and notifies the other party. Disputes go to the admins,
who release to the seller or refund the buyer.

## Going live

- **Payments:** set `PAYMENT_PROVIDER="paystack"` and `PAYSTACK_SECRET_KEY`. Add the webhook
  URL `https://<domain>/api/payments/paystack/webhook` in the Paystack dashboard.
  The app collects the buyer's payment and records release and refund decisions. Paying
  out to the seller and making refunds are still done in the Paystack dashboard
  (Transfers / Refunds). Automating them is the next step.
- **SMS / WhatsApp:** set `NOTIFY_PROVIDER="termii"`, `TERMII_API_KEY` and `TERMII_SENDER_ID`.
  WhatsApp needs a WhatsApp-enabled Termii sender.
- **Database (Hostinger MySQL):** in `prisma/schema.prisma` set `provider = "mysql"`, set
  `DATABASE_URL="mysql://USER:PASS@127.0.0.1:3306/DB"`, then run `npx prisma db push`.
- **Uploads:** ID documents and listing photos are stored in `UPLOAD_DIR` (outside `public/`)
  and served only through `/api/files/[id]`. Only the owner and admins can open ID documents.
  Keep that folder on persistent storage and back it up.
- Set a long random `AUTH_SECRET` and `APP_URL` to the public domain.

## Join flow (waitlist)

- The landing page asks one question at a time: buy or sell, then the product, then the visitor's biggest problem.
- It answers that problem, then asks for a name and a phone number.
- A 6-digit SMS code confirms the number. Only then is the person saved to the waitlist and sent a welcome text.
- It opens as a pop-up a few seconds after a first visit, and from every "Join waitlist" button. Closing it snoozes it for 3 days. It also appears inline in the footer.
- Questions, problems and answers are in `lib/join.ts`.
- Limits: the existing per-number OTP limits, plus 8 codes per IP address per hour.
- `/admin/waitlist` shows each person's answers and the most common problems.

## Images

- `public/images/products/` holds product cut-outs (transparent WebP) used by the hero, crop cards and listing placeholders.
- `public/images/photos/` holds full photos (plantation, FFB bunch, palm oil) used on large listing views and the sign-in page.
- Each crop's images are set in `COMMODITIES` in `lib/constants.ts`. The hero slides are set in `SLIDES` in `components/Hero.tsx`.
- To add a crop image: remove the background, trim it, and export WebP at most 900 px wide.

## Theme

Flax `#EDE383` and moss `#365004` lead, with tomato, carrot, beet and leaf as accents
(`app/globals.css`). Anton display type, mono eyebrows, chamfered top-right corners and
glass navigation are used on both the landing page and the app.

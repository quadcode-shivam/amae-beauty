# amaé beauty store

E-commerce storefront and admin panel built with Next.js 16 (App Router, TypeScript, Tailwind CSS 4), Supabase (Postgres, Auth, RLS) and Razorpay in test mode.

## Setup

Needs Node 20 or newer, a free Supabase project and Razorpay **test** keys.

1. `npm install`
2. In the Supabase SQL editor run these files **in order**:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_stock_functions.sql`
   - `supabase/seed.sql` (sample catalogue)
3. Copy `.env.example` to `.env.local` and fill it in.
4. In Supabase > Authentication, turn **off** public sign-ups (only admins need accounts).
5. `npm run dev` and open http://localhost:3000

### Test admin account

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters) in `.env.local`, then run `npm run create-admin`. Sign in at `/admin/login`. No password is stored in the repository.

### Razorpay

- Use keys starting `rzp_test_`. The app refuses live keys.
- Webhook (needed once deployed): URL `https://YOUR-DOMAIN/api/webhooks/razorpay`, event `order.paid`, and the same secret as `RAZORPAY_WEBHOOK_SECRET`.
- Test cards and UPI IDs are listed in Razorpay's test mode documentation.
- Leave `RAZORPAY_API_BASE` unset. It exists only so tests can point at a local stub.

### Deploy (Vercel)

Import the repository, add the variables from `.env.example` (not the `ADMIN_*` pair), deploy, then add the webhook.

## How stock stays correct

1. **Reserve.** `create_order` locks each variant row (`SELECT ... FOR UPDATE`, sorted by id to avoid deadlocks), checks stock, deducts it and writes the order in one transaction.
2. **Pay.** The server opens a Razorpay order for the total stored in the database. The browser never sends a price.
3. **Verify.** An order becomes `paid` only after an HMAC signature check (`/api/checkout/verify`) or a signed webhook.
4. **Release.** Closing the payment window returns the stock at once. Abandoned reservations expire after 15 minutes and are released the next time the catalogue, checkout or admin is loaded.
5. **Late payment.** If money arrives after release and the stock is gone, the order is marked `refund_required` for the admin.

A `CHECK (stock_quantity >= 0)` constraint is the last line of defence.

## Tests

`npm test` starts a temporary local Postgres (no Supabase or Docker needed), applies the migrations and checks: 20 buyers racing for one unit, deadlock-free multi-item carts, rollback, server pricing, release and refund paths, and RLS.

## Layout

| Folder | Contents |
| --- | --- |
| `app/(store)` | Storefront, cart, checkout, quiz, game |
| `app/admin` | Login, products and stock, orders, server actions |
| `app/api` | Cart quote, checkout, verify, cancel, webhook |
| `components`, `lib`, `types` | UI, data access, shared types |
| `proxy.ts` | Session refresh and admin redirect (Next 16's name for middleware) |
| `supabase` | Migrations and seed |

## Assumptions

- One product (Air Veil Lip Mousse) with shades as variants.
- **Cocoa Silk** and **Mauve Muse** are made-up sample shades that reuse other shade photos. Rename or remove them.
- The announcement bar promises 15% off a first order, so the server applies it (first order per email).
- Shipping is free, currency is INR, and each shade is limited to 10 per order.
- Palette follows the written brief (`#9B111E`, `#FFF8F3`); the PDF handoff lists slightly different values.
- FAQ, help and policy wording is placeholder copy. Confirm claims such as "cruelty-free" before launch.
- Images are high-resolution screen captures of the Figma prototype, not exports. They look sharp at normal desktop sizes; replace the files in `public/images` with real Figma exports for print or very large screens.
- Where the Figma file disagrees with the data or the brief, the data wins: prices come from the database (Figma shows ₹549/₹599 in places) and product names are the real shade names.
- Left out of the Help form on purpose: file attachments and reCAPTCHA.
- The reels are still images and the social links are plain text, as no videos or profile URLs were supplied.

## Not finished

- No order confirmation emails.
- Refunds are flagged, not issued automatically.
- No rate limiting on checkout or contact endpoints, so someone could hold stock for 15 minutes with repeated unpaid orders.
- Contact messages are saved in `contact_messages`; there is no admin screen for them.
- No Privacy Policy, Terms or Blog pages.
- Images are added by URL; there is no file upload.
- Not yet run against a hosted Supabase project or the real Razorpay checkout window.

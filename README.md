# amaé beauty store

E-commerce storefront and admin panel built with **Next.js 16 (App
Router, TypeScript, Tailwind CSS 4)**, **Supabase (Postgres, Auth,
RLS)** and **Razorpay (test mode)**.

This guide covers local setup, Supabase configuration, admin account
creation, Razorpay test setup, Vercel deployment, and post-deployment
checks.

> **Important:** Never commit `.env.local`, paste secret keys into chat,
> or expose the Supabase `service_role` key or Razorpay Key Secret in
> browser-side code. Keep all server secrets in local environment
> variables or Vercel **Secret** variables.

------------------------------------------------------------------------

## 1. Requirements

You need:

-   Node.js **20 or newer**
-   npm
-   A GitHub account and this repository
-   A free Supabase project
-   A Razorpay account for test-mode keys (Razorpay test mode does not
    require live-payment KYC)
-   A Vercel account for deployment

Check Node and npm:

``` bash
node --version
npm --version
```

------------------------------------------------------------------------

## 2. Install the project

Clone the repository, then open its folder:

``` bash
git clone https://github.com/quadcode-shivam/amae-beauty.git
cd amae-beauty
npm install
```

If you already have the project downloaded, open a terminal in the
project folder and run only:

``` bash
npm install
```

------------------------------------------------------------------------

## 3. Create and configure Supabase

### 3.1 Create a Supabase project

1.  Open [Supabase](https://supabase.com/dashboard).
2.  Create a new project.
3.  Choose an organization, project name, database password, and region.
4.  Wait until the project is ready.
5.  Open **Project Settings → API Keys** (the dashboard wording may
    vary).

Keep the project URL and keys private where appropriate. The project URL
and publishable/anon key are intended to be used by the browser; the
service-role key is privileged and must remain server-only.

### 3.2 Get the three Supabase values

The application expects these exact environment-variable names:

  ---------------------------------------------------------------------------------------------------
  Environment variable              Supabase value                            Vercel/local type
  --------------------------------- ----------------------------------------- -----------------------
  `NEXT_PUBLIC_SUPABASE_URL`        Project URL,                              Public Config
                                    e.g. `https://YOUR-PROJECT.supabase.co`   

  `NEXT_PUBLIC_SUPABASE_ANON_KEY`   Publishable key (`sb_publishable_...`) or Public Config
                                    legacy `anon` key                         

  `SUPABASE_SERVICE_ROLE_KEY`       Legacy `service_role` key                 Secret
  ---------------------------------------------------------------------------------------------------

**Do not put the `service_role` key into `NEXT_PUBLIC_*`, client-side
code, GitHub, or a public Config variable.**

Supabase has introduced newer key names. Even if the dashboard calls the
browser key a **Publishable key**, keep the application variable name
exactly as `NEXT_PUBLIC_SUPABASE_ANON_KEY`, unless the application code
is deliberately changed.

For `SUPABASE_SERVICE_ROLE_KEY`, use the legacy `service_role` key from
the Supabase API settings if it is available. Do not assume that a new
`sb_secret_...` key is interchangeable with the legacy service-role key
without updating and verifying the app's server code.

### 3.3 Run the SQL files in the correct order

In Supabase, open **SQL Editor → New query**. Open each SQL file from
the repository, copy its complete contents into the SQL editor, and run
it.

Run these files in this exact order:

1.  `supabase/migrations/0001_schema.sql`
2.  `supabase/migrations/0002_rls.sql`
3.  `supabase/migrations/0003_stock_functions.sql`
4.  `supabase/seed.sql`

Wait for each query to finish successfully before running the next one.
The seed file inserts the sample catalogue.

### 3.4 Disable public sign-ups

In Supabase Authentication settings, turn **off public sign-ups**. Admin
accounts are created separately using the project's `create-admin`
script.

------------------------------------------------------------------------

## 4. Configure local environment variables

Create `.env.local` in the project root (the same folder as
`package.json`).

You can copy `.env.example` and rename the copy to `.env.local`, or
create `.env.local` manually.

Use this template:

``` env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_LEGACY_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_LEGACY_SERVICE_ROLE_KEY

# Razorpay TEST mode only
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Admin account creation script only
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=CHANGE_THIS_TO_A_STRONG_PASSWORD
```

Replace the Supabase placeholders with the values from your own Supabase
project.

### Which values can stay blank?

-   The three Supabase variables must be filled for the database-backed
    application and admin creation.
-   `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` can remain blank while
    setting up Supabase and creating the admin account. Checkout will
    not work until valid Razorpay test keys are configured.
-   `RAZORPAY_WEBHOOK_SECRET` can remain blank until you configure the
    Razorpay webhook. Add the same secret to the app environment and
    Razorpay webhook settings before relying on webhook payment
    confirmation.
-   `ADMIN_EMAIL` and `ADMIN_PASSWORD` are required when running
    `npm run create-admin`. Use a strong password of at least 10
    characters.

Do not add quote marks unless the value itself requires them. Do not add
spaces around `=`.

### Keep `.env.local` private

Make sure `.env.local` is ignored by Git. Do not commit it or upload it
to GitHub. The repository should contain `.env.example` with empty
placeholders, not real credentials.

------------------------------------------------------------------------

## 5. Create the admin account

The admin account is created in Supabase by running a script from your
local computer. Adding `ADMIN_EMAIL` and `ADMIN_PASSWORD` to Vercel does
**not** create the account.

1.  Confirm the Supabase variables and `ADMIN_EMAIL` / `ADMIN_PASSWORD`
    are filled in `.env.local`.
2.  Open PowerShell or a terminal in the project root.
3.  Run:

``` bash
npm run create-admin
```

4.  Read the terminal output. If the script reports an error, fix that
    error before continuing.
5.  Open:

``` text
https://YOUR-DOMAIN/admin/login
```

For local testing, use:

``` text
http://localhost:3000/admin/login
```

Sign in using the exact email and password configured in `.env.local`.

If the admin already exists, do not assume rerunning the script resets
its password. Check the script output and the project's current
account-management behavior.

------------------------------------------------------------------------

## 6. Run locally

Start the development server:

``` bash
npm run dev
```

Open:

-   Storefront: `http://localhost:3000`
-   Admin login: `http://localhost:3000/admin/login`

Stop the server with `Ctrl + C`.

Before testing checkout, make sure the Razorpay test keys are
configured. Do not use live Razorpay keys; this application is intended
to reject live keys.

------------------------------------------------------------------------

## 7. Configure Razorpay TEST mode

### 7.1 Generate test API keys

1.  Sign in to the [Razorpay
    Dashboard](https://dashboard.razorpay.com/).
2.  Switch to **Test Mode**.
3.  Open **Account & Settings → API Keys** (menu wording may vary).
4.  Generate a test key pair.
5.  Copy the Key ID and Key Secret when shown. Save the secret securely
    because the dashboard may not show it again.

Set:

  Environment variable    Value
  ----------------------- ----------------------------------------
  `RAZORPAY_KEY_ID`       Test Key ID beginning with `rzp_test_`
  `RAZORPAY_KEY_SECRET`   Secret paired with that test Key ID

### 7.2 Razorpay server IP allowlist

If Razorpay displays a **Server IP addresses** allowlist:

-   Do not add your laptop's public IP as a workaround for a
    Vercel-hosted production app. Vercel server requests do not
    necessarily originate from your laptop.
-   If the dashboard allows the allowlist to be left empty, leave it
    empty while testing.
-   If Razorpay requires one or more IP addresses, first confirm the
    supported outbound/static IP solution for your Vercel plan and
    deployment region, or ask Razorpay support which configuration is
    supported. Do not guess or enter random IP addresses.

### 7.3 Configure the webhook

The webhook is needed for deployed payment notifications.

1.  In Razorpay, open **Account & Settings → Webhooks**.
2.  Add a webhook with this URL, replacing the domain if necessary:

``` text
https://YOUR-DOMAIN/api/webhooks/razorpay
```

3.  Subscribe to the `order.paid` event.
4.  Set a strong webhook secret of your own.
5.  Put that exact same value in `RAZORPAY_WEBHOOK_SECRET` in
    `.env.local` and Vercel.
6.  Save the webhook.

The webhook secret is separate from the Razorpay API Key Secret. Never
use the API Key Secret as the webhook secret unless the application and
webhook configuration explicitly require that (this project expects the
separate `RAZORPAY_WEBHOOK_SECRET`).

Use Razorpay's official test-mode documentation for supported test cards
and UPI IDs. Test mode does not collect real money.

------------------------------------------------------------------------

## 8. Deploy to Vercel

### 8.1 Import the GitHub repository

1.  Open [Vercel](https://vercel.com/).
2.  Choose **Add New → Project**.
3.  Import `quadcode-shivam/amae-beauty`.
4.  Keep the detected Next.js framework settings unless the project
    requires a specific override.
5.  Deploy after adding the environment variables below.

### 8.2 Add environment variables

Open the Vercel project:

**Settings → Environment Variables**

Add the following application variables. Select the environments in
which you intend to deploy (normally Production and Preview).

  ---------------------------------------------------------------------------------
  Variable                          Value                   Vercel type
  --------------------------------- ----------------------- -----------------------
  `NEXT_PUBLIC_SUPABASE_URL`        Supabase Project URL    Config

  `NEXT_PUBLIC_SUPABASE_ANON_KEY`   Supabase Publishable    Config
                                    key or legacy anon key  

  `SUPABASE_SERVICE_ROLE_KEY`       Supabase legacy         Secret
                                    service_role key        

  `RAZORPAY_KEY_ID`                 Razorpay test Key ID    Secret
                                    (`rzp_test_...`)        

  `RAZORPAY_KEY_SECRET`             Razorpay test Key       Secret
                                    Secret                  

  `RAZORPAY_WEBHOOK_SECRET`         The webhook secret you  Secret
                                    created                 
  ---------------------------------------------------------------------------------

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are used by the local
`npm run create-admin` script. They are not required as Vercel
deployment variables for normal login, and adding them to Vercel does
not create an admin account.

**Important notes about Vercel variable types:**

-   `NEXT_PUBLIC_*` values are intentionally exposed to the browser by
    Next.js. Use Config for the Supabase URL and publishable/anon key.
-   A saved Vercel Secret is write-only and cannot necessarily be
    converted to Config. If a public `NEXT_PUBLIC_*` variable was
    mistakenly created as Secret and Vercel will not let you change its
    type, delete that variable and recreate it as Config with the same
    exact name and correct value.
-   Never make `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, or
    `RAZORPAY_WEBHOOK_SECRET` public.
-   Do not add similarly named integration variables unless the
    application code is updated to read them. This repository's expected
    names are the exact names listed above.

### 8.3 Redeploy after changing variables

Environment variable changes apply to new deployments. After adding or
changing them:

1.  Open **Deployments** in Vercel.
2.  Redeploy the latest deployment, or push a new commit.
3.  Wait for the deployment to finish and show **Ready**.
4.  Open the production URL in a fresh browser tab.
5.  If an old page shows a Server Action deployment mismatch,
    hard-refresh with `Ctrl + Shift + R` or open a private/incognito
    window after the latest deployment is Ready.

------------------------------------------------------------------------

## 9. Verify the deployed store

Check each item:

-   [ ] Storefront opens without a server error.
-   [ ] Product catalogue loads from Supabase.
-   [ ] Product variants and stock display correctly.
-   [ ] `/admin/login` opens.
-   [ ] The admin account created by `npm run create-admin` can sign in.
-   [ ] Admin products and stock pages load.
-   [ ] Test checkout creates a Razorpay test order.
-   [ ] Payment verification works.
-   [ ] The Razorpay webhook is configured and receives the `order.paid`
    event.

If the storefront says the database is not connected, verify the three
Supabase environment variables, their values, selected Vercel
environments, SQL migration status, and whether the latest deployment
was created after the variables were saved.

If the admin page fails after login, inspect the latest Vercel Function
Logs for the actual server error. A generic page error alone does not
identify whether the cause is environment configuration, database
access, authentication, or a deployment mismatch.

------------------------------------------------------------------------

## 10. Stock and payment flow

1.  **Reserve:** `create_order` locks each variant row
    (`SELECT ... FOR UPDATE`, sorted by id to avoid deadlocks), checks
    stock, deducts it, and writes the order in one transaction.
2.  **Pay:** The server opens a Razorpay order for the total stored in
    the database. The browser never sends the trusted price.
3.  **Verify:** An order becomes `paid` only after an HMAC signature
    check (`/api/checkout/verify`) or a signed webhook.
4.  **Release:** Closing the payment window returns stock at once.
    Abandoned reservations expire after 15 minutes and are released the
    next time the catalogue, checkout, or admin is loaded.
5.  **Late payment:** If money arrives after release and the stock is
    gone, the order is marked `refund_required` for admin attention.

A database constraint (`CHECK (stock_quantity >= 0)`) is the final
safeguard against negative stock.

------------------------------------------------------------------------

## 11. Tests

Run:

``` bash
npm test
```

The test suite starts a temporary local Postgres instance (no Supabase
or Docker needed) and checks stock concurrency, multi-item cart
deadlocks, rollback, server-side pricing, stock release/refund paths,
and RLS.

------------------------------------------------------------------------

## 12. Project layout

  -----------------------------------------------------------------------
  Folder                              Contents
  ----------------------------------- -----------------------------------
  `app/(store)`                       Storefront, cart, checkout, quiz,
                                      game

  `app/admin`                         Login, products and stock, orders,
                                      server actions

  `app/api`                           Cart quote, checkout, verify,
                                      cancel, webhook

  `components`, `lib`, `types`        UI, data access, shared types

  `proxy.ts`                          Session refresh and admin redirect
                                      (Next.js 16's name for middleware)

  `supabase`                          SQL migrations and seed data
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Current assumptions and known limitations

-   One product (Air Veil Lip Mousse) with shades as variants.
-   **Cocoa Silk** and **Mauve Muse** are sample shade names that reuse
    other shade photos. Rename or remove them before launch if they are
    not real catalogue items.
-   The announcement bar promises 15% off a first order, so the server
    applies it (first order per email).
-   Shipping is free, currency is INR, and each shade is limited to 10
    per order.
-   Palette follows the written brief (`#9B111E`, `#FFF8F3`); the PDF
    handoff lists slightly different values.
-   FAQ, help, and policy wording is placeholder copy. Verify all claims
    (including claims such as "cruelty-free") before publishing.
-   Images are high-resolution screen captures of the Figma prototype,
    not original Figma exports. Replace files in `public/images` with
    proper exports for print or very large screens.
-   Where the Figma file disagrees with the data or brief, database
    values take priority. Prices come from the database; product names
    use the actual shade names.
-   The Help form does not include file attachments or reCAPTCHA.
-   Reels are still images and social links are plain text because no
    videos or profile URLs were supplied.

### Not yet implemented / production readiness

-   Order confirmation emails.
-   Automatic refunds (refunds are flagged for admin handling, not
    issued automatically).
-   Rate limiting on checkout or contact endpoints. Repeated unpaid
    orders could reserve stock for up to 15 minutes.
-   Admin screen for contact messages saved in `contact_messages`.
-   Privacy Policy, Terms, and Blog pages.
-   Image file upload (images are added by URL).
-   Full end-to-end validation against a hosted Supabase project and
    real Razorpay checkout should be completed before accepting live
    payments.

------------------------------------------------------------------------

## 14. Before going live

Do not switch to live payments until all of the following are complete:

-   [ ] Confirm product names, shade names, prices, stock, shipping,
    discount, and product images.
-   [ ] Replace placeholder FAQ, help, and policy copy with approved
    business wording.
-   [ ] Publish Privacy Policy and Terms.
-   [ ] Complete Razorpay account activation/KYC and live payment setup,
    if required by Razorpay.
-   [ ] Configure and verify production webhook delivery.
-   [ ] Test successful, failed, cancelled, abandoned, and late-payment
    scenarios.
-   [ ] Review Supabase RLS policies and keep service-role credentials
    server-only.
-   [ ] Add monitoring, backups, and rate limiting before launch.
-   [ ] Use live Razorpay credentials only after the application has
    been deliberately configured and tested for live mode. The current
    application is documented as test-mode-only and refuses live keys.

# BAE — Three Labels. One Movement.

Frontend for the BAE music label collective site (BigDripUniverse, AG20, ElmayanaConcept), built from the provided
wireframes/mockups. Next.js App Router + TypeScript + Tailwind CSS v4 + Framer Motion, ready to connect to a real
backend.

**This README is developer/technical documentation** — setup, architecture, environment variables. For a
plain-English guide to actually *using* the site day to day (adding shows and pricing, managing artists/releases/
news, issuing tickets, configuring the WhatsApp widget, and more), log in as an admin and go to **Admin → 
Documentation** (`/admin/docs`) — it's built into the app itself so it's always one click away for whoever's
running the site.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4** — design tokens (colors, fonts) live in `src/app/globals.css` under `@theme`
- **Framer Motion** — scroll-reveal and micro-interactions
- **Postgres** (built and tested against [Neon](https://neon.tech)) — every real content type, order, ticket,
  account, and admin-uploaded image lives here by default — see "Database" and "Image uploads" below
- **Vercel Blob** *(optional)* — a CDN upgrade for admin-uploaded images once you outgrow Neon's free storage;
  not required to go live — see "Image uploads" below
- **Resend** — email delivery for the newsletter, contact form, and digital ticket delivery
- **Paystack** — ticket checkout (REST API, no SDK) — see "Ticketing backend" below
- **Google OAuth 2.0** — "Continue with Google" (hand-rolled, no SDK) — see "Connecting Google Sign-In" below
- **qrcode** — generates the QR code on each digital ticket
- **lucide-react** — icon set

## Getting started

This app needs a Postgres database to run — even locally — because every piece of real content (events, artists,
releases, news, accounts, orders, tickets, settings) is read and written through it; there's no file-based fallback.
The easiest path is to use your real Neon database for local development too (Neon's free tier is generous and it's
already on the internet, so there's no local Postgres to install):

```bash
npm install
cp .env.example .env.local
# edit .env.local and set DATABASE_URL to your Neon connection string — see "Database" below
npm run dev
```

Visit `http://localhost:3000`. On first run, the app creates its tables if they don't exist yet and seeds the
starting catalog content. It also creates an admin account, but **only** from credentials you supply:

```
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<a long, unique password>
```

Both are required in **every** environment. There is no default admin account: if they are unset, none is created, the
reason is logged, and you set them and restart. (Earlier versions shipped `admin@bae.band` / `BaeAdmin!2026` — that
hardcoded pair is gone from the code. If an account with that email still exists in your database, change its password
or delete it: the app will not do it for you.)

Log in at `/login` with your credentials to reach `/admin`.

### Passwords, recovery and getting locked out

Password settings live on **`/account`** (also linked as "Password & Security" in the admin sidebar), because they are
per-person rather than per-site:

- **Change password** — requires your current password, and signs out every *other* session you have open.
- **Recovery email** — an optional second address. When it's set, `/forgot-password` sends the reset link there
  instead of to your sign-in address, and you can enter *either* address on that page. Set this if your sign-in
  address can't receive mail.

Both require your current password to change, so a stolen session can't quietly redirect resets to someone else's
inbox or lock you out.

**If you're locked out and email isn't working**, reset the password straight in the database:

```bash
node --env-file=.env.local scripts/reset-password.mjs you@example.com
```

It prints a new random password once and invalidates that account's existing sessions. This needs only
`DATABASE_URL` — no email, no `RESEND_API_KEY` — so it works even when mail delivery is broken.

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

## Project structure

```
src/
  app/
    page.tsx                 Home
    artists/                 Artist roster, filters, pagination
    releases/                Catalog, featured release + tracklist
    events/                  Upcoming/past events, venues (DB-backed)
    tickets/                 Event picker + live ticket quantity/price calculator + real checkout
    tickets/confirm/         Order confirmation — verifies payment, issues digital tickets
    ticket/[code]/           Public digital ticket page (QR code for entry)
    login/ signup/           Auth pages
    account/                 Customer dashboard — orders, tickets w/ QR, change password
    verify/                  Door-staff scanner: redeem a ticket, block re-use (admin-gated)
    admin/                   Admin dashboard (see "Accounts & admin" below)
    admin/docs/              In-app operator guide — "how to use this" for whoever runs the site day to day
    media/                   Videos, photos, playlists, podcasts (tabbed)
    culture/                 BAE Culture stories, highlights, Instagram grid
    news/                    Featured + latest news, categories, press
    about/                   Company story, impact stats, values
    contact/                 Contact form (Resend) + FAQ
    privacy/ terms/ cookies/ Legal pages (shared LegalLayout)
    faqs/                    Categorized FAQ accordion
    api/
      auth/                      signup, login, logout, change-password
      admin/                     events CRUD, ticket void, user role — all admin-gated
      newsletter/route.ts        POST { email } → Resend
      contact/route.ts           POST { name, email, subject, message } → Resend
      checkout/route.ts          POST — prices an order server-side, starts a Paystack transaction,
                                  finds-or-creates the buyer's account
      verify/route.ts            POST { code } — redeems a ticket at the door, blocks re-use
      webhooks/paystack/         POST — Paystack payment webhook (production confirmation path)
  components/
    layout/                  Header (auth-aware), Footer, AnnouncementBar, NewsletterForm, ConditionalChrome
    auth/                    LogoutButton
    brand/                   BaeMark (logo), SocialIcon, StreamingIcon (Spotify/Apple Music/etc.)
    admin/                   ImageUpload (shared by all four admin content forms)
    widgets/                 WhatsAppWidget — floating chat button + Chat/FAQ panel
    sections/                Reusable page sections (Hero, PageHero, LabelStrip, …)
    cards/                   ArtistCard, ReleaseCard, EventCard, NewsCard, StreamingLinks
    ui/                      Button, Tabs, Select, Accordion, Placeholder, Skeleton, …
    legal/                   LegalLayout, LegalHero (shared by Privacy/Terms/Cookies)
  lib/
    data.ts                  Mock content (labels, artists, releases, news) + Event seed source
    types.ts                 Shared TypeScript types
    labelStyle.ts            Per-label Tailwind class + icon lookups
    nav.ts                   Nav links, footer columns, social links
    auth/
      token.ts               Edge-safe: signs/verifies the session cookie (Web Crypto HMAC only)
      session.ts              Node-only: cookie get/set + getCurrentUser() (does the DB lookup)
      password.ts             scrypt password hashing
    db/
      client.ts               Generic JSON-file read/write (the "database")
      schema.ts                User/SafeUser types, DbEvent alias
      users.ts                 User CRUD
      events.ts                Event CRUD — this is what /admin/events manages
      artists.ts               Artist CRUD — /admin/artists
      releases.ts               Release CRUD — /admin/releases
      news.ts                   News post CRUD — /admin/news
      settings.ts               Singleton site settings (WhatsApp widget config) — /admin/settings
      seed.ts                  Bootstraps the default admin + seeds events/artists/releases/news once
    ticketing/
      store.ts                 Order/Ticket CRUD — includes issueManualTicket() for admin-issued comp tickets
      paystack.ts, qr.ts, finalize.ts   Same as before
  middleware.ts              Redirects unauthenticated/wrong-role requests away from /admin, /account, /verify
```

## Content model — what's real vs. still static

**Real / database-backed and admin-manageable:** events (with ticket tiers, pricing, labels), artists, releases
(with tracklists **and streaming platform links** — see "Streaming links" below), news posts, orders, tickets,
users, and site-wide settings (currently just the WhatsApp widget config — see "WhatsApp chat widget" below). These
live in Postgres (see "Database" above) and are created/edited through `/admin`, not hardcoded — content an admin
creates or edits shows up on the public site immediately, no publish step.

**Still static mock content:** culture stories (on `/culture`), venues, and the three label descriptions
(BigDripUniverse/AG20/ElmayanaConcept — name, tagline, colors) — these live in `src/lib/data.ts` as before. This
was a deliberate scope call: labels rarely change (there are only three, and adding a fourth is a bigger decision
than a CRUD form), venues are minor, and culture stories are editorial content that overlaps heavily with news. To
make these real too, follow the exact pattern already used for artists/releases/news:

1. Add a `db/` module with CRUD functions (see `src/lib/db/artists.ts` as the simplest template), seeded once from
   the existing static array in `seed.ts`.
2. The consuming page is likely already a `"use client"` component importing the static array directly — convert
   it to receive that data as a prop instead, fetched server-side in its `page.tsx` (see how `ArtistsClient` /
   `artists/page.tsx` do this).
3. Add the equivalent `/admin/<thing>` list + create/edit form pages, following `/admin/artists` as the template —
   the list page, delete button, and form component are almost entirely copy-paste-adjust.

`formatNaira()` in `data.ts` formats ticket prices — swap for your real currency/locale as needed.

## Accounts & admin

There are two account roles: **customer** and **admin**.

- **Customers** can sign up at `/signup`, or an account is created for them automatically the first time they check
  out with a new email (standard ticketing UX — no forced signup before buying). Either way, `/account` shows their
  order history and every ticket they own, each with its live status (valid / used / void) and QR code, and lets
  them change their password.
- **Admins** log in at the same `/login` and land on `/admin` — a dashboard covering the proposal's "Event
  Management" section and then some: an overview (revenue, orders, tickets sold/scanned, upcoming events), full
  CRUD on **events** (name, date, venue, labels, description, dynamic ticket tiers), **artists** (name, genre,
  label, bio, status), **releases** (title, artist, label, type, year, blurb, dynamic tracklist), and **news**
  posts (title, category, excerpt, date, read time) — each with a list page, create/edit forms, and delete. There's
  also a tickets list with **issue** (manual/comp ticket), **edit** (holder name, tier, status), **void**, and
  **delete** actions, a read-only orders list, and a users list where an admin can promote another account.
  Anything created or edited here shows up on the public site immediately — there's no separate "publish" step.
- `middleware.ts` redirects unauthenticated requests to `/admin`, `/account`, or `/verify` to `/login`, and redirects
  a non-admin away from `/admin` — but every one of those routes/API handlers also independently re-checks the
  session server-side (see `getCurrentUser()`), so the middleware redirect is a UX nicety, not the only thing
  standing between a request and the data.
- Sessions are a signed, httpOnly cookie (HMAC-SHA256) — no session table, so nothing to clean up, but also no way
  to revoke a single session early short of rotating `SESSION_SECRET` (which invalidates all of them). That's a
  reasonable trade for an MVP; swap for DB-backed sessions if you need per-session revocation later.
- Set a real `SESSION_SECRET` in `.env.local` before deploying — without one, a loud console warning fires and an
  insecure hardcoded fallback is used so local dev still works.
- Forgotten your password? `/forgot-password` emails a reset link (Resend, dry-run-logged if no API key is set)
  that's valid for 1 hour and single-use — see "Connecting Resend" below. This works for both customer and admin
  accounts.
- "Continue with Google" is on both `/login` and `/signup` — see "Connecting Google Sign-In" below for setup. A
  Google-linked account has no local password; `/account` shows a "Set a password" link (routed through the same
  forgot-password flow) instead of a change-password form for those accounts.

## Connecting Google Sign-In

1. Create a project at [Google Cloud Console](https://console.cloud.google.com), then **APIs & Services → OAuth
   consent screen** — fill in an app name and your email (a couple of minutes, no approval needed for basic login).
2. **APIs & Services → Credentials → Create Credentials → OAuth Client ID**, type **Web application**.
3. Add an **Authorized redirect URI**: `${NEXT_PUBLIC_SITE_URL}/api/auth/google/callback` — for local dev that's
   `http://localhost:3000/api/auth/google/callback`.
4. Copy the generated Client ID and Client Secret into `.env.local` as `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
5. Without these set, clicking "Continue with Google" redirects straight back to `/login` with a clear "Google
   sign-in isn't set up yet" message rather than erroring — safe to leave unconfigured while developing.

**How it works:** `/api/auth/google` redirects to Google's consent screen with a random `state` value stored in a
short-lived cookie (CSRF protection); `/api/auth/google/callback` verifies that state matches, exchanges the
returned code for an access token, fetches the profile (email, name, picture) from Google's userinfo endpoint, and
either logs in an existing account (matched by Google ID, or by email if a password account with that email already
exists — it gets linked rather than duplicated) or creates a new customer account. See
`src/app/api/auth/google/callback/route.ts` for the full flow.

**Important — not tested live:** this sandbox has no network access to `accounts.google.com` or `oauth2.googleapis.com`,
so this flow is written exactly to Google's documented OAuth 2.0 spec but has **not** been exercised against the
real API. Before trusting it, test the full loop with real credentials: click "Continue with Google" → approve on
Google's real consent screen → confirm you land on `/account` (or `/admin` if that Google email matches an admin
account) → confirm a `User` record was created in `.data/users.json` with a `googleId` and `avatarUrl` set.

## Connecting Resend

The newsletter signup (in the footer and a few CTA bands) and the contact form on `/contact` both POST to local API
routes (`/api/newsletter`, `/api/contact`) that are already wired for [Resend](https://resend.com):

1. Create a Resend account and verify a sending domain.
2. Copy `.env.example` to `.env.local` and fill in:
   - `RESEND_API_KEY`
   - `RESEND_FROM` — must be on your verified domain
   - `RESEND_NOTIFY_TO` — inbox that receives signups/messages
3. Without an API key set, both routes still return success and just `console.log` the payload — so the UI is fully
   testable before the backend is live.
4. Where the code says `// TODO`, that's where you'd persist newsletter subscribers to a real mailing list
   (Resend Audiences, a CRM, etc.) instead of only emailing a notification.

## Database

Every real content type (events, artists, releases, news, users, orders, tickets, settings, password reset tokens)
is stored in Postgres — see `src/lib/db/pg.ts` for the connection and schema, and `src/lib/db/*.ts` /
`src/lib/ticketing/store.ts` for the per-table modules built on it. There's no file-based fallback: `DATABASE_URL`
is required to run the app at all, locally or in production.

### Connecting Neon

1. Create a [Neon](https://neon.tech) project (the free tier is enough for an MVP/single-event launch).
2. In the Neon dashboard, copy the **pooled** connection string — the one with `-pooler` in the hostname, e.g.
   `postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=verify-full`. Use the pooled one, not
   the direct one: Vercel runs each request in its own short-lived serverless function, and without connection
   pooling that would quickly exhaust Neon's direct connection limit under any real traffic.
3. Add it to `.env.local` (local dev) and to your Vercel project's environment variables (production) as
   `DATABASE_URL`.
4. That's it — no separate migration step to run. The app creates its own tables on first connection
   (`CREATE TABLE IF NOT EXISTS`, see `ensureSchema()` in `src/lib/db/pg.ts`) and seeds the starting catalog content
   and default admin account the same way it always did (see `ensureSeeded()` in `src/lib/db/seed.ts`) — just
   writing to real rows now instead of local JSON files.

### How the data is modeled

Most content tables (`events`, `artists`, `releases`, `news`, `site_settings`, `orders`, `tickets`) store each
record as a single `data JSONB` column keyed by its own id, rather than a fully normalized relational schema — these
types already carry nested structures (ticket tiers, tracklists, streaming links, order line items) that are always
read and written as one unit, so a real, concurrent-safe, persistent JSONB row is a deliberate, honest middle step:
genuinely production-safe, but not yet fully normalized. `users` is a real relational table (with a unique
constraint on `email` and `google_id`, which the old JSON-file version had no way to enforce). `orders` and
`tickets` additionally get indexed real columns for the fields looked up outside of "by id" (`user_id`,
`paystack_reference`, `order_id`) so those queries don't need to scan JSONB.

If you later want full normalization (e.g. a separate `ticket_tiers` table with a foreign key to `events`), the
per-table modules in `src/lib/db/*.ts` are the only place that needs to change — every route handler and page calls
these same exported functions and doesn't know or care how the row is actually shaped.

### Local development without touching your production database

Using the same Neon database for local dev is the path of least setup, but if you'd rather keep them separate,
either create a second, free Neon project for development, or use Neon's **branching** feature to fork your
production database into an isolated dev branch with its own connection string. A local Postgres (e.g. via Docker:
`docker run -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16`) also works — `DATABASE_URL` just needs to point at
any reachable Postgres server; only a managed host like Neon additionally needs `sslmode=verify-full` in the connection
string, which is how `src/lib/db/pg.ts` decides whether to use TLS.

## Image uploads

Every admin content form (Artists, Releases, Events, News) has an image field — click to upload a JPG/PNG/WebP/GIF
up to 5MB. The uploaded photo replaces the gradient `Placeholder` art everywhere that content is shown publicly
(cards, detail pages) immediately, no extra step.

**Default storage: Postgres, not a file on disk.** `/api/admin/upload` saves the image bytes as a row in the
`uploaded_images` table (see `src/lib/db/images.ts`) and serves them back at `/uploads/<id>` through a dynamic
route handler (`src/app/uploads/[filename]/route.ts`) that reads the row per request. This is deliberate, not a
shortcut: an earlier version wrote files to local disk, which doesn't survive on a serverless host with an
ephemeral/read-only filesystem like Vercel (confirmed by testing — every upload crashed there with a 500 error).
Storing the bytes in the same Postgres database the rest of the content already lives in needs **zero extra
services, signups, or environment variables** beyond the `DATABASE_URL` the app already requires — the right
default for a free Vercel + free Neon setup, which is what most people launching a first event are on. The route
strips path-like components from the requested id before querying, so a request like `/uploads/../../.env` 404s
rather than doing anything unexpected.

One real tradeoff worth knowing: Neon's free tier has a storage cap (check your current limit on
[neon.tech/pricing](https://neon.tech/pricing) — these change over time), and every upload counts against it
alongside your actual content rows. For a single-event MVP with a modest number of artist photos, release covers
and event images, this is very unlikely to matter; if you're running many events with heavy media, keep an eye on
usage or move to the Blob option below.

**Optional upgrade: Vercel Blob.** If you later want images on a real CDN instead of served through a function —
or you outgrow Neon's free storage — connect a Blob store (Vercel dashboard → project → **Storage** → **Create
Database** → **Blob** → **Connect to Project**; note this is a paid add-on on Vercel beyond a small free trial,
which is why it's optional here, not the default). Vercel adds `BLOB_READ_WRITE_TOKEN` to the project automatically
once connected — `/api/admin/upload` checks for it and switches to Blob immediately, with no other code changes,
since the response shape (`{ url }`) is identical either way and `ImageUpload.tsx` doesn't know or care which mode
is active.

## Streaming links

Each release in `/admin/releases` has a "Streaming Links" section — pick a platform (Spotify, Apple Music, YouTube
Music, Audiomack, Boomplay, SoundCloud) and paste the song's URL, add as many as apply. These show up as small
branded icon links on release cards across the site, and as full labeled buttons on the "Featured Release"
spotlight on `/releases` (replacing the generic "Listen Now" button once at least one link is set). Icons and
brand colors live in `src/components/brand/StreamingIcon.tsx` — add a new platform there and to the
`StreamingPlatform` type in `src/lib/types.ts` if you need one not already listed.

## WhatsApp chat widget

A floating WhatsApp-branded chat button appears on every public page (bottom-right), building on the original
support-widget concept from the early mockups but implemented as a real, interactive component rather than a
static link. Configure it at **Admin → Settings**: turn it on/off, set the WhatsApp number (digits only, country
code first — e.g. `2348012345678`), the greeting message, and a list of quick-reply prompts.

Opening the widget shows two tabs:

- **Chat** — the greeting message, clickable quick-reply prompts that populate the message box, and a send button
  that opens `wa.me/<number>` in a new tab with the message pre-filled. There's no way to have an actual embedded
  WhatsApp conversation on a website without WhatsApp's Business Platform API (a separate paid Meta integration,
  out of scope here) — this hands off to the real WhatsApp app/web the same way the vast majority of "WhatsApp
  widgets" on real business sites work.
- **FAQ** — an inline accordion pulling from the same question set as `/faqs` (`src/lib/faqData.ts` — mark an
  entry `widgetPriority: true` to have it surface first in the compact widget view), so visitors can self-serve an
  answer before escalating to a real chat. Ends with a "Still need help? Chat with us" button that switches back to
  the Chat tab.

A small teaser bubble appears a few seconds after page load (once, dismissible) to draw attention to the widget
without being intrusive. The widget is hidden on `/admin`, `/login`, `/signup`, `/verify`, and the password-reset
pages — see `ConditionalChrome` — same as the header/footer.

## Ticketing backend — how it works

`/tickets` has a **real, working** purchase flow: select a show and quantity → enter your details →
`/api/checkout` prices the order server-side, finds-or-creates the buyer's account and signs them in, and starts a
Paystack transaction → Paystack redirects back to `/tickets/confirm` → payment is verified and digital tickets
(with QR codes) are issued and emailed → each ticket lives at a public URL (`/ticket/[code]`) *and* shows up on the
buyer's `/account` dashboard → door staff redeem it at `/verify` (admin-only), which blocks re-scanning an
already-used ticket. This matches the flow in JK Technology's proposal: **Public Event Website → Online Ticket
Sales → Digital Tickets → Event Verification** — plus accounts on both sides (buyer and admin), which the proposal
didn't originally scope but were requested afterward.

### Connecting Paystack

1. Create a [Paystack](https://paystack.com) account (test mode is fine to start).
2. Add to `.env.local`:
   - `PAYSTACK_SECRET_KEY` — from your Paystack dashboard
   - `NEXT_PUBLIC_SITE_URL` — your real deployed URL in production (used to build the Paystack callback URL, ticket
     QR codes, and the emailed ticket links)
3. In the Paystack dashboard, point your webhook URL at `https://yourdomain.com/api/webhooks/paystack`. The webhook
   is the reliable, production-grade confirmation path — the redirect to `/tickets/confirm` is a good UX but isn't
   guaranteed to fire (the buyer might close the tab), so the webhook is what should be trusted to actually issue
   tickets in production.
4. Without `PAYSTACK_SECRET_KEY` set, checkout runs in **dry run mode** during local development only
   (`NODE_ENV !== "production"`): it skips Paystack entirely and goes straight to the confirmation page, which
   finalizes the order as if payment succeeded. That is what makes the entire purchase → ticket → verification loop
   testable without a real payment account. In production a missing key is a hard error: checkout and the webhook
   both refuse to process anything rather than treating a payment as successful. The amount and currency reported by
   Paystack are always compared against the order before tickets are issued.
5. **Important:** the live Paystack API calls (`initialize`/`verify` in `src/lib/ticketing/paystack.ts`) are written
   to Paystack's documented spec but were **not** exercised against the real API while building this — this sandbox
   can't reach `paystack.co`. Test with a real test-mode secret key before trusting it with real money.

### Paying ticket revenue into a different bank account (subaccounts)

If the Paystack account belongs to one company but the ticket money should settle to another (for example the
platform owner's account vs the label's), use a Paystack **subaccount** — nothing manual, no transfers between
accounts, and the money never sits in the wrong account in between.

Go to **`/admin/settings` → Ticket payouts**, pick the bank, enter the 10-digit account number, and set the
percentage the *main* Paystack account keeps (`0` means everything settles to the payout account). The account name
is resolved with Paystack before the subaccount is created, so a typo fails there instead of paying the wrong bank
account. Once saved, every new ticket payment is split automatically.

Things to know before relying on it:

- **Subaccount codes are environment-specific.** One created with a test key will **not** work once a live key is in
  place — checkout fails with an invalid subaccount. The settings page shows which mode you're connected in and warns
  you about this. **Set the payout account up again after switching to your live key.**
- **Whose name is on the customer's card statement?** With a subaccount on someone else's Paystack account, that
  account holder is the merchant of record: they appear on the statement, and disputes/refunds land on them. If the
  split is 0% and there's no commercial reason for it, the cleaner arrangement is for the business selling the tickets
  to hold its own Paystack account — the split then isn't needed at all.
- **`percentage_charge` is documented ambiguously** by Paystack ("the default percentage charged when receiving on
  behalf of this subaccount"). Confirm the direction with one small live transaction before trusting it with real
  ticket revenue.
- **Paystack's own processing fee** is charged separately from the split; check who bears it on that same test
  transaction.
- The admin dashboard's revenue figure sums **gross** order totals, so with a split it shows total ticket revenue
  rather than what the main account actually keeps.

### The data layer

Orders and tickets are stored in Postgres via `src/lib/ticketing/store.ts` — see "Database" above for the
connection, schema, and how to set up `DATABASE_URL`. This is exactly the piece the proposal's "Database" line item
covers.

### Door verification (`/verify`)

This page is gated to admin accounts only — `middleware.ts` redirects logged-out visitors away from the page, and
`POST /api/verify` independently requires an admin session of its own (the middleware matcher covers page routes,
not the `/api` tree, so the route handler is what actually protects it). A ticket's QR code encodes a URL
(`/verify?code=...`), so any phone's native camera app can scan it and open the page with the code pre-filled;
there's also a manual entry field for typing a code in directly. Scanning calls `POST /api/verify`, which looks the
ticket up, rejects unknown codes, rejects tickets already marked used (showing when/who scanned it) or voided, and
otherwise marks it used and approves entry. Redemption is a single conditional database write, so two simultaneous
scans of the same ticket cannot both be approved. Who scanned is taken from the signed-in admin's session, not from
anything typed into the form. Note that everyone scanning tickets currently needs a full admin account (which also
grants access to `/admin`) — there's no lighter-weight "door staff" role. If you want bouncers to be able to scan
without also being able to edit events/pricing, that'd be a good next role to add (see `Role` in
`src/lib/db/schema.ts`).

## SEO, social previews and icons

- Every public page sets its own title, description, canonical URL and Open Graph/Twitter tags via
  `pageMetadata()` in `src/lib/seo.ts`. Add it to any new page — without it, a page inherits the site-wide tags and
  shared links preview with the homepage's text.
- **`public/og.png`** is the homepage's 1200×630 brand card. Other public pages use their own 1200×630 PNG
  generated by `src/app/social/[page]/route.tsx`. Titles, descriptions and card headlines live together in
  `src/lib/seoPages.ts`; add new public pages there to give them a matching preview. Images are public, require
  no database or credentials, and contain only editorial copy. Both Open Graph and Twitter include image alt text.
- Favicons are `src/app/icon.png` (512×512) and `src/app/apple-icon.png` (180×180); Next serves them and injects the
  `<link>` tags automatically.
- `src/app/robots.ts` and `src/app/sitemap.ts` are generated from `NEXT_PUBLIC_SITE_URL`, so **the URLs inside them
  require that variable to be set to your real domain**. `src/lib/siteOrigin.ts` validates the origin and fails
  production builds when it is missing; localhost is only an automatic fallback in development. Configure the
  public HTTPS origin (without a path, query or fragment) before building and deploying. The sitemap omits
  `lastModified` until reliable content modification dates are available.
- Admin, account, auth, verification and ticket pages are all `noindex` and disallowed in `robots.txt`. Ticket URLs
  are bearer credentials, so `/ticket/*` is excluded in both places.
- Structured data (JSON-LD) describes BAE as an `Organization` with the three labels as members, and uses
  the tagline as its slogan. It is emitted from `src/app/layout.tsx` and deliberately omits `sameAs`
  because the social links in `src/lib/nav.ts` point at bare platform domains rather than real profiles — add the real
  profile URLs there and to the JSON-LD once they exist.

## Design notes

- Color tokens, font variables and a couple of custom utilities (`.bg-grain`, `.text-stroke`) are defined once in
  `src/app/globals.css` under `@theme` — Tailwind v4 auto-generates utility classes from these (e.g. `bg-ink`,
  `text-gold`, `border-bigdrip`).
- Fonts (Archivo + Inter) are self-hosted via `next/font/local` from `src/fonts/` rather than `next/font/google`, so
  the build has no external network dependency at build time.
- `Placeholder` (`src/components/ui/Placeholder.tsx`) renders the gradient/pattern art standing in for photography —
  swap it for real `next/image` usage once you have artist photos, event photography, etc.
- The Home page uses a permanent dark theme; every interior page uses a light theme with a dark header/footer — this
  matches the two visual modes in the original mockups.

## Known gaps / next steps

- Only one admin role — see the door-verification note above about a lighter "staff" role for door scanning
  without full content-editing access.
- The Postgres schema uses JSONB columns for most content types rather than a fully normalized relational schema —
  see "How the data is modeled" under "Database" above for why that's a deliberate, honest choice and not a
  shortcut, and how to normalize further if you need to later.
- The Postgres migration (schema creation, every db/ and ticketing/ module, the full purchase → ticket →
  verification loop, password reset, settings) was built and live-tested end-to-end against a real local Postgres
  server, including killing the server process entirely and starting a fresh one on a different port afterward to
  confirm data survives a real cold start rather than an in-memory cache — but it has **not** been exercised
  against a real Neon database (no network access to neon.tech from the environment this was built in). Test
  against your real Neon connection string before trusting it with a real event.
- `next build` itself needs a reachable database (the root layout reads the logged-in user and site settings on
  every page, and Next.js prerenders the built-in 404 page at build time) — `src/app/layout.tsx` sets
  `export const dynamic = "force-dynamic"` specifically to avoid this, but confirm your `DATABASE_URL` is set as a
  Vercel environment variable before deploying, not just added after the first deploy, or the build will fail with
  a clear "DATABASE_URL is not set" error rather than a confusing one.
- Paystack integration is written to spec but hasn't been exercised against the live API (no network access to
  `paystack.co` from the environment this was built in) — test with a real test-mode key before launch.
- Google sign-in is likewise written to spec but not exercised live (no network access to Google's OAuth endpoints
  here) — test the full consent-screen round trip with real credentials before relying on it.
- Culture stories, venues and label descriptions are still static — see "Content model" above for how to extend
  the same admin-CRUD pattern to them.
- The WhatsApp widget hands off to `wa.me` rather than hosting a real embedded conversation — that would require
  WhatsApp's Business Platform API (a separate paid Meta integration with phone number verification), out of scope
  here. This is the standard pattern for website WhatsApp widgets, not a shortcut specific to this build.
- No automated tests yet.
- Every page is now server-rendered per-request (rather than statically generated) because the header needs to know
  who's logged in on every request — expected and correct, just worth knowing if you're benchmarking response times.

## Mapping this to the JK Technology proposal

If you're reading this alongside the "Upcoming Show — Digital Event Platform" proposal: the **application code**
above covers the event website, online ticket sales, digital tickets and QR verification described in sections 2–4.
What it doesn't include is the **infrastructure** in section 6 — domain, SSL, hosting, a production database, and
business email — that's still needed to actually put this live at a real URL, and is exactly what that line item
covers. The `.env.example` / README setup above is the "configuration" work referenced in section 8, ready to hand
to whoever provisions that infrastructure.

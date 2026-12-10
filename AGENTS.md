<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:fynd-project-rules -->

# Fynd

Marketing site for Fynd — a platform that helps small businesses get Google reviews
and get found across search, maps, directories, and AI search.

Stack: Next.js (App Router) · TypeScript · Tailwind CSS v4 · lucide-react.

## Design system

`design.md` in the repo root is the **source of truth** for brand, color, type,
components, and layout. Do not introduce colors, fonts, radii, shadows, or
component patterns that aren't defined there.

Tokens live in `src/app/globals.css` under `@theme`. Tailwind v4 is CSS-first —
there is no `tailwind.config.js`. The `design.md` Tailwind snippet is v3-shaped;
the `@theme` block is the translated, authoritative version.

Key conventions:
- **Body copy is Medium (500)**, not Regular. Regular is for small/caption text only.
- Headlines split across two lines with the payoff word in Fynd Green
  (`SplitHeading`, or the `line1`/`line2` props on `Hero` / `CtaCloser`).
- Green and orange fail contrast on white for small text. For green text on
  white use `#0F8F6E` (`text-fynd-green-text`). Never use red — orange covers errors.
- Icons: outline only, 1.75–2px stroke, colored by domain. Lucide is the base set.
- One background texture per section, never two stacked.
- Chart series order is fixed: blue → green → orange → navy.

## Where things live

- `src/lib/brand.ts` — canonical copy, colors, the four pillars, nav config.
  Import strings from here rather than retyping them.
- `src/lib/utils.ts` — `cn()`. Note it uses `extendTailwindMerge` to register the
  custom named font sizes (`text-body`, `text-h3`, …). Without that registration
  tailwind-merge reads them as color classes and silently strips `text-white`.
  **Add any new named font size to that list.**
- `src/components/brand/` — logo mark, wordmark, lockup.
- `src/components/ui/` — Button, Card, Layout (Container/Section/Eyebrow), DataViz.
- `src/components/textures/` — dot grid, topographic lines, dotted world map, gradient block.
- `src/components/sections/` — the reusable signature page blocks from design.md §10.
- `src/components/site/` — Nav and Footer.

Hero map pins are positioned as percentages in an overlay layer and only render
at `lg` and up: below that the hero stacks and there is no band clear of the text.


## Site map (Nov 3, 2026)

The public pages link to each other now; the funnel links do not.

- **`/`** is a hub (`src/app/page.tsx`, sections in
  `src/components/sections/home/`): it sells nothing itself, shows each
  service with that service page's own illustration (the /manage search
  card, the /watch reviews dashboard demo, the /manage drawn site, the
  /manage live storefront), the real Salt Salon before/after, the numbers
  panel, the FAQ, and a closer that links to the call or to /reviews. Copy
  is `home` in `copy.ts`. The old $97 landing page (`LandingPage`) is what
  `/start` still renders.
- **Nav** (`src/components/site/Nav.tsx`, config `nav` in `brand.ts`):
  Reviews → `/reviews`, Website → `/website`, Management → `/manage`, and
  "Book a call" → `/demo`. The $99 `/optimize` is **not** in the nav on
  purpose (Luke: "just kind of there if someone needs it"): it is a band on
  the homepage and a footer link (`footerServices`).
- **`/reviews`** is the indexable Review System page: /watch's sections
  with the `reviews` copy (since Nov 17, 2026 the 7-day free trial,
  plan `review-trial`, as on /watch; Luke retired the charge-today
  checkout, and `/offer/reviews` now mints the trial too). The /watch section components take a `copy` prop for this.
- **`/website`** is in /manage's shape: `WebsiteHero` with the drawn site,
  `BundleIncludes`, the first two weeks on `WatchTrialTimeline`,
  `ManagePricing` on the `website-reviews` plan, FAQ, closer. Copy is
  `bundle.page`. No offer clock, no strikethrough.
- **Never linked from anywhere:** `/watch` (its logo is not a link and its
  footer has no services column), `/start`, `/call`, `/growth`. Keep it that way; the
  grep for `href="/watch`, `/start`, `/call` outside their own routes
  should come back empty.

## Funnel pages — /start and /call

Built from `review-system-landing-pages.md` (the build spec). Two pages, ~85%
shared; the only structural difference is the conversion module: Stripe checkout
on `/start`, GHL calendar on `/call`. Mobile at 390px is the primary target —
the links get texted to a prospect who is still on the phone.

- **All copy lives in `src/content/copy.ts`.** Never inline strings in JSX —
  headlines get rewritten and A/B tested without touching components.
- **Testimonials are real quotes only** (`src/content/testimonials.ts`). Slots
  with `quote: null` render nothing. Never invent a testimonial, name, business,
  town, or before/after stat.
- **Urgency must be true** (spec §5). The deadline comes from the `exp` query
  param; missing/past/garbage falls back to the cohort date in `copy.ts`. Never
  build a session-based countdown that resets, fake viewer counts, or a timer
  whose expiry doesn't change anything.
- **Both pages are `noindex, nofollow`** — the pricing differs from the public
  site.

Stripe Checkout is live in `src/lib/stripe.ts`: full price up front, extended
first period. The customer pays $97 at checkout and that payment carries them
to the next billing day — the 1st or the 15th, whichever falls first on or
after one month from signup (`src/lib/billing-anchor.ts`). First periods run
28–46 days and **nothing is prorated in either direction**; the extra days are
given away deliberately in exchange for collecting a whole month on day one.

This is **two operations, not one**:

1. A `payment` mode Checkout Session collects $97 and saves the card
   (`setup_future_usage: "off_session"`).
2. `ensureSubscription` creates the subscription against that saved card, with
   a trial running to the anchor.

Subscription mode was tried and rejected on wording — it can only produce this
shape via a trial, and Checkout then derives "Try …", "N days free" and "Pay
and start trial" from it, none of which can be overridden and "free" is untrue
when $97 was just taken. (`billing_cycle_anchor` cannot do it at all: Stripe
refuses `proration_behavior: "none"` in a session carrying a one-time price.)

Splitting it opens a window where a customer has paid and has no
subscription, so `ensureSubscription` is called from **both** the
`checkout.session.completed` webhook (`src/app/api/stripe/webhook/route.ts`)
and the `/start/welcome` success page. Either can win. It is idempotent twice
over: it looks for a subscription already tagged `checkout_session_id`, and
the create carries an idempotency key. **Never make it non-idempotent** — the
two callers race on every normal checkout.

The webhook returns 500 on failure *on purpose*, so Stripe retries; that retry
is what rescues a paid customer whose subscription did not get made. It needs
`STRIPE_WEBHOOK_SECRET`; without it the route 503s and the success page is the
only thing creating subscriptions.

### Onboarding steps — /onboarding (every checkout lands here)

Since Nov 4, 2026 **every** Stripe success URL is `/onboarding?session_id=…`
(all three `PLANS` and both `ONE_TIME` products in `stripe.ts`). The old
landing pages (`/start/welcome`, `/manage/welcome`) still exist but
nothing lands on them (`/optimize/thanks` was deleted Nov 17, 2026); `/onboarding` is now the
`ensureSubscription` backstop they used to be. It was an AI chat from Nov 4;
on Nov 17, 2026 Luke replaced it with a plain list of steps per service
("I'm not sure if an AI chatbot is really necessary") and the chat code was
deleted. Don't bring a chat back without asking.

- **`src/lib/services.ts`** — `OnboardingService` (`reviews`,
  `reviews-trial`, `website-reviews`, `manage`, `optimize`, `website`),
  `serviceFromMetadata(session.metadata)`, the per-service GHL tag. The
  billing shapes (`Plan`/`TrialPlan`/`OneTimeProduct`) are a different cut;
  don't merge them.
- **`src/content/onboarding-steps.ts`** — all the copy: the steps (Luke's
  own onboarding notes, client-facing), which service gets which, the
  "what happens next" lines, the page strings. Reviews / trial / manage:
  Google access + customer list and CRM. Optimize: Google access only.
  Website: get a domain, give access (GoDaddy delegate access to
  `domainAccessEmail`, luke@gradydigital.com; Namecheap / Cloudflare /
  Squarespace share access; anywhere else, reply to the welcome email with
  the registrar login — Luke, Nov 17, 2026: he'd rather have the login
  than have them update DNS themselves, so there is no "I'll do DNS
  myself" option), send logo/photos/services/area/colors by replying to the
  welcome email. Website + Reviews: both groups.
- **`/onboarding/google-profile`** — how to create and verify a Google
  Business Profile (Luke's salon-suite guide `gbp_setup.pdf`, made general:
  signage first, create, Google's process, video verification), linked from the Google access step ("Don't have a Business Profile yet? Check out how to set one up →",
  `helpLink`, opens in a new tab, so the page has no back link). Copy is
  `createProfilePage`. Don't claim you can connect before
  Google verifies (unconfirmed for the connect platform).
- **`OnboardingSteps`** (`src/components/sections/onboarding/`) renders it,
  with a tick-off checklist kept in the visitor's localStorage only (it
  tells us nothing).
- **Env:** `FYND_GBP_ACCESS_URL` is the one Google-profile connect link for
  every customer (the white-labelled platform's); unset, the page and email
  say the link comes by email within 1 business day.
  `GHL_ONBOARDING_FORM_ID` is the GHL form "Fynd Onboarding: Customer List
  & CRM" (`1NlBHd9hwJOW4D3vb7Pd`, Grady Digital location; created by API
  Nov 17, 2026; fills contact fields `contact.fynd_customer_list` (file),
  `contact.fynd_crm` (dropdown), `contact.fynd_other_platform`) embedded in the customer-list step from `GHL_EMBED_HOST`,
  prefilled with email/name/phone from Stripe; unset, the step says to
  reply to the welcome email with the list. Both read in `src/lib/connect.ts`.
- **Dev preview:** `/onboarding?preview=<service>` renders that service's
  steps with a stand-in customer. `NODE_ENV === "development"` only.
- **The email** (`src/content/emails.ts`, sent by the webhook through GHL's
  conversations API in `src/lib/ghl-email.ts`, idempotent by the tag
  `fynd-email:<service>`) is the way back in: the same link, what to have
  handy, the "what happens next" lines; the $99 email carries the access
  link itself. It goes out from `FYND_EMAIL_FROM` (`Luke at Fynd
  <luke@fynnd.co>`). Since Nov 17, 2026 the Grady Digital subaccount has
  `mg.fynnd.co` as a verified dedicated sending domain (beside
  `mg.gradydigital.com`), header "Luke at Fynd" / luke@fynnd.co; its SPF,
  DKIM (`mailo._domainkey.mg`), CNAME, two MX and `_dmarc.mg` records are
  in Netlify DNS (NS1). Every Domain Configuration slot (calendar, payments,
  1:1, bulk, campaign, workflow, client portal, default, OTP) is 100%
  mg.fynnd.co; gradydigital.com no longer sends (Luke: the subaccount is
  kept only for its A2P registration). **GHL ignores `emailFrom` from the
  API unless the location's Business Profile email is on the same domain**:
  the Friendly Business Name is "Fynd" and the Business Email luke@fynnd.co
  (Nov 17); the Legal Business Name stays "Grady Digital LLC" for A2P.
  Verified with a test send: "Luke at Fynd <luke@fynnd.co>", delivered.
  fynnd.co itself still has **no MX** (luke@fynnd.co can't receive mail
  outside GHL). A separate `mail.fynnd.co` Mailgun setup in the zone is
  the GHL agency-level account's (Luke, Nov 17, 2026); leave it alone.
- Notifications (GHL workflows, published Nov 17, 2026, each an internal
  app notification to Luke that opens the contact): "Onboarding form
  submitted: notify Luke" (Form submitted = the onboarding form) and
  "Subscription started: notify Luke" (Contact tag added = `fynd-paid`,
  which the webhook puts on every subscription, trial included, and never
  on a one-time purchase). Not built: stalled-onboarding nudges.
- The connect link (`FYND_GBP_ACCESS_URL`) is the Fynd-branded
  `seo.fynnd.co/external-gbp-invitation/…` since Nov 17, 2026 (was
  seo.gradydigital.com), locally and in Netlify.

### Free GBP audit — leads webhook (Nov 17, 2026)

The free audit tool is `auditUrl` in `brand.ts` (audit.seo.fynnd.co, the
white-labelled platform's; its `/light-audit/search` URL is the
no-sign-in, embeddable version). The nav button, the homepage hero and
closer, and the `FreeAudit` band (home, /reviews, /website with its own
`bundle.page.audit` wording, /manage) all link out to it in a new tab.
Its "GBP Audit Leads Webhook" setting points at
`/api/webhooks/gbp-audit?key=<GBP_AUDIT_WEBHOOK_SECRET>`: the route
reads whatever payload arrives (`src/lib/gbp-audit-lead.ts`, shape not
documented to us, matched by key names), upserts the GHL contact (source
"GBP Audit"), adds the tag `gbp-audit-lead` **as a separate call** (an
upsert's `tags` replaces the contact's tags), and attaches the whole
payload as a note. The GHL workflow "GBP audit lead: notify Luke"
(Contact tag added = `gbp-audit-lead` → internal app notification to
Luke, opens the contact) does the push. Keep the tag and the workflow in
step.

### Permanent payment links — /offer/<slug>

Stripe Checkout URLs die after 24 hours, so links texted to leads point at
`/offer/<slug>` instead (`src/app/offer/[slug]/route.ts`). Each visit mints
a fresh session and 303s to Stripe. The offers are a table in
`src/lib/offers.ts`; a new deal is one line there plus its link-preview text
in `offerLinks` in `copy.ts`.

- `billing: "now"` reuses `createCheckoutSession` unchanged.
- `fynnd.co/offer/website-monthly` (Luke, Dec 4, 2026): the website for
  $47 a month, nothing upfront. Plan `website-monthly`, same-day billing
  ($47 today, then on that day monthly) on its own price "Fynd Website"
  (`price_1Uizw13sJGpur4Vmc2ekCvVe`, created Dec 4); website onboarding
  steps and tag. `HOSTING_PRICE_ID` is really $97/month despite its name;
  two hand-made client subscriptions stay on it (Luke, Dec 4, 2026), and
  `/offer/website` ($249 then that price) is no longer used. Don't send it.
- `fynnd.co/offer/manage-349` (Luke, Dec 9, 2026): full management at
  $349/month instead of $297, otherwise identical (same-day billing,
  same product "Fynd Profile Management", manage onboarding and tag).
  Plan `gbp-management-349` on its own price
  `price_1Ukvg93sJGpur4Vmt0unpUpF`; the $297 price and its subscriptions
  are untouched.
- `billing: "deferred"` is a **setup-mode** session: no charge, card saved.
  `ensureSubscription` then creates the subscription with a trial to the
  start date and adds the one-time charge as an invoice item **on that
  subscription, created after it** (a trialing subscription issues a $0
  invoice at creation and would sweep up an earlier item, charging it today).
  The session expires an hour before the start date; after that the link
  sends people to the plan's public page.
- Backing out of ANY checkout returns to the plain page it came from, with
  no `?cancelled` note and no `?plan` tab switch (Luke, Nov 3, 2026: no
  "still deciding? book a call" after the back button). The note and the
  flag are gone from the code; don't add them back.
- Link-preview crawlers (iMessage, WhatsApp, Slack) get a static OG card and
  never mint a session or fire `checkout_started`.

The recurring product's Stripe **description** carries the standing billing
policy and renders in the order summary. It lives in the Stripe Dashboard, not
in this repo.

### One-time products — /optimize ($99)

`/optimize` sells a one-off Google Business Profile optimization. It is a
different billing shape from everything above: **one `payment` mode session,
card not saved, and no subscription afterwards.** `createOneTimeCheckoutSession`
in `src/lib/stripe.ts` builds it, and the product table there (`ONE_TIME`)
holds the second one-off too: **`website-build`, the $249 website on its
own** (Luke, Nov 3, 2026). Since Nov 17, 2026 `fynnd.co/offer/website`
sells the plan `website-hosting` instead: $249 today, then the $47/month
hosting price (`HOSTING_PRICE_ID`) from the anchor, landing on
`/onboarding` with the website steps. The `/website` page's own deal,
$249 then $97/month, is `fynnd.co/offer/website-reviews`. (The `website`
offer is now `billing: "one-time"`, no plan; the Website + Reviews plan is
still the /website page's own button and the `nov1` link), tagged
`fynd-website-paid`. It has no thanks page yet (Luke): success lands back
on /manage and only the webhook records the customer. Copy is `optimize` in `copy.ts`; the drawn
profile card is fictional and labelled "Example" — never swap in a client's
without permission.

- Sessions carry `billing: "one-time"` and `product`, **not `plan`**.
  `ensureSubscription` checks for that first and returns `none`. Without
  that guard a one-time session has no `plan`, falls back to the review
  system, and gets a $97/month subscription hung on a $99 purchase. Keep
  the guard ahead of `readBilling`.
- Success goes to `/onboarding` (the Google access step only). The
  webhook writes the contact to GHL with tag `fynd-gbp-paid` and **no**
  pipeline card. (`/optimize/thanks`, with its old manager-invite steps,
  was deleted Nov 17, 2026.)
- `OneTimeProduct` is a separate type from `Plan` in `stripe-plans.ts` on
  purpose; `CheckoutButton` accepts either (`Purchasable`).

### Full management — /manage ($297/month, plan `gbp-management`)

`/manage` sells the monthly service that keeps the profile the way the $99
leaves it, reviews included. **What the page says the service does comes
from the white-labelled platform behind it** (Merchynt's Paige,
merchynt.com/paige) — don't add a deliverable that platform doesn't list
(it does not do Q&A or hours upkeep, and guarantees nothing). Review
requests are by text only; the price is per profile.

Billing is **same-day monthly**, not the review system's anchored shape
(Luke, Nov 3, 2026, to match the page's "charged today, then on the same
day each month"): the plan `gbp-management` carries `billing: "same-day"`
in the `PLANS` table, and `createCheckoutSession` hands it to
`createSameDayCheckoutSession` — a subscription-mode Checkout on the
$297 recurring price (`MANAGE_PRICE_ID`, product "Fynd Profile
Management", whose Stripe description is the same-day policy) with no
trial, so Stripe takes $297 today, creates the subscription itself and
renews on this day monthly. `ensureSubscription` sees `mode:
"subscription"` and only tags the subscription with the session id. It
lands on **/manage/welcome**, not /start/welcome (the review onboarding
form does not apply). The webhook tags the GHL contact
`fynd-manage-paid` and still opens the onboarding card. `/offer/manage` is the permanent link. Copy is `manage` in
`copy.ts`; sections live in `src/components/sections/manage/`. **The
page is Paige's own sales page rebuilt in Fynd's branding, section for
section and in its order** (Luke, Nov 2, 2026: "basically copy the
paige page and put the fynd branding on it") — keep new sections in
that shape rather than inventing a layout. Its illustrations (the
"new customer" call, the channel ring, the sample report, the website
browser) are drawn and fictional; the report carries Paige's own
"numbers are illustrative" caption. What it leaves out on purpose is
Paige's customer results, testimonials and vendor stats (not Fynd's to
claim; the one exception is the real salon heatmap pair in the sample
report, credited in the caption to "the platform full management
runs on"), the citations add-on, and anything agency- or
platform-revealing — see the note on `manage` in `copy.ts` and
`progress.md` before adding a section back. The $99 one-off is linked
from the price card and the closer; `/optimize`'s managed
section links here.

### Free trial — /watch (plan `review-trial`)

`/watch` sells one thing: the Review System free for `offer.trialDays`
(7) days, then $97/month. No website plan, no $197-to-$97 strikethrough,
no offer clock on that page. **The page carries /manage's argument for
reviews only, in its own format** (Luke, Nov 3, 2026): the copy is
`watch` in `copy.ts`, section for section the shape of `manage`'s, and
the components are the page's own in `src/components/sections/review/`
(`WatchHowItWorks`, `WatchTrialTimeline`, `WatchProof`,
`WatchFeatureGrid`, plus the homepage's `ObjectionFaq` and `FinalCta`).
The one /manage component on it is `ManagePricing`, because Luke asked
for that card. (The /manage sections also take a `copy` and `tone` —
the first design, commit `a59f45e`, used them; defaults keep /manage as
it was.) Keep every claim one the homepage FAQ or feature list already
makes; the numbers panel's figures are documented on
`watch.judge.numbers`. The card's button posts `review-trial` — a
`TrialPlan`, kept apart from `Plan` because every `Plan` charges a month
up front.

**Billing is the one SUBSCRIPTION-mode checkout on the site**
(`createTrialCheckoutSession`; `billing: "trial"` in `offers.ts`;
`/offer/trial` is the permanent link and the /watch button mints the
same session). Checkout saves the card and creates the subscription
itself on the trial's own $97 price (`TRIAL_PRICE_ID`, product "Fynd
Review System", whose Stripe description carries the trial wording;
the shared "Fynd" product's description is the 1st/15th policy and
would print here otherwise) with `trial_period_days: 7`; Stripe
charges $97 when the trial ends and on that day each month after. No
billing anchor, no first invoice, no `ensureSubscription` create: that
function sees `mode: "subscription"`, tags the subscription with the
session id once (so the webhook's `checkout_completed` fires once) and
returns. Subscription mode is right here because "7 days free" is
true; it stays wrong for the paid-first-period plans. Never route
`review-trial` into `createCheckoutSession`.

### Call funnel — /growth (Nov 23, 2026)

alveradigital.com/growth's structure in Fynd's offer: the growth plan,
full management $297/mo with the website built **free** (Luke, Nov 23,
2026; only this page offers that, /manage still says $249). noindex, unlinked. Copy is
`growth` in `copy.ts`; components in `src/components/sections/growth/`.
The two-question card posts to `/api/growth/lead` (GHL upsert on the
phone, tag `growth-lead` as a separate call, revenue band as a note), then
goes to `/demo` with the calendar prefilled; a GHL failure still forwards.
Business name is required (Luke, Dec 1, 2026; the
API route rejects a blank one too). GHL workflow "Growth lead: notify Luke
& Keegan" (published Dec 1, 2026; Contact tag added = `growth-lead` → two
internal app notifications, Luke and Keegan, opening the contact) does the
push. The `/demo` calendar ("Demo Call") still uses GHL's default form,
which has no business-name field. The hero video is
`public/Fynd-VSL.mp4` (Luke, Dec 1, 2026; 2:42, 1080p, 37 MB, moov at the
front so it streams), poster `public/Fynd-VSL-poster.webp`;
`NEXT_PUBLIC_GROWTH_VIDEO_SRC` / `_POSTER` override them, and an empty SRC
shows the same-size "Video coming soon" placeholder. Proof shows real
quotes only.

### Trade website mockups — /mockup/<slug> (Dec 1, 2026)

Built from `MOCKUP_BUILD.md`. One template (`MasterMockup`,
`src/components/mockup/`) with three trade configs
(`src/lib/mockup/trades/`: plumbing, hvac, electrical). One JSON record per
lead in `data/mockups/<slug>.json`, written by
`npx tsx scripts/build-mockups.ts` from `data/leads.csv`, which also writes
`out/ghl-import.csv` (gitignored) for GHL's `mockup_url` field. Re-running
keeps slugs stable by `place_id`.

- **Google content is never stored** (Places terms: `place_id` only). Photos,
  rating, reviews and hours are fetched live in `src/lib/mockup/places.ts`
  (4s timeout, 10-minute in-memory cache). Any failure renders from the
  record; a lead never gets a 500. `CLOSED_PERMANENTLY` renders the
  "preview has expired" 404.
- This is the business's site, so it uses the trade's accent color, not
  the Fynd palette. Fynd shows only in the banner and the footer line.
- Never invent facts. Copy is generic per trade, and a section with no
  data (gallery, reviews, hours, rating badge under 3 reviews) is hidden.
- Stock photos (`public/mockup-stock/<trade>/1-6.webp`, from Pexels, free
  license, Dec 1, 2026) fill in under 3 Google photos, **behind the hero and
  About only**, rotated by slug. The gallery and Our Work are Google photos
  or nothing: stock there would pass as the business's own work. The OG
  image still uses the accent color when there is no Google photo.
- `data/leads.csv` (the raw lead list) is gitignored; only `data/mockups/`
  ships.
- noindex via metadata and an `X-Robots-Tag` header (`next.config.ts`).
  The JSON files and the OG font are read at runtime, so they are in
  `outputFileTracingIncludes`; keep that when moving them.
- Never linked from anywhere, like /watch. **No "claim this site" anywhere**
  (Luke, Dec 1, 2026): the banner only says who built the preview, and the
  quote form's submit just says nothing was sent. The mockups link nowhere
  on Fynd; the pitch lives in the SMS (Luke plans to link a YouTube VSL).
- **Multi-page since Dec 1, 2026**, after alveradigital.com/mockup/north-and-oak
  (Luke). `[slug]/layout.tsx` renders `MockupShell` (nav `Header.tsx`, the
  footer in that site's columns, the phone bar) around every page; `loadView`
  (`src/lib/mockup/load.ts`) is `cache`d so layout, page and metadata share
  one Google lookup. Home is `MasterMockup`; the inner pages (Our Work,
  Services, `services/<service>`, About, Service Areas, Reviews, Contact) are
  **title only** (`PageTitle`), on purpose ("doesn't need actual content on
  those individual pages"). The quote form is in the home hero (a dark card
  beside the H1, like North & Oak's); every quote button goes to its `#quote`.
- **The business name is never cropped in the nav** (Luke, Dec 1, 2026).
  Names run to 107 characters, so `Header.tsx` measures itself: the name
  wraps to two lines and steps down a size; the phone pill becomes an icon
  when room is short; and if the name and the full nav still don't fit, that
  site keeps the menu button on desktop. Measure with `offsetWidth`, not
  `scrollWidth` (that counts the closed dropdown panels).
- **Long GBP names are trimmed for display** (`shortenBusinessName` in
  `format.ts`, Luke, Dec 1, 2026): over 30 characters, cut at `|`, ` - `,
  `: `, a mid-name LLC/Inc., " in {Place}", or a comma followed by a
  lowercase sentence, then a trailing city/state/ZIP is dropped. 50 names
  change; the import prints each one. Slugs and the GHL `company_name` keep
  the full name.
  Our Work and Reviews leave the nav and 404 when there are no photos or no
  reviews. Subpages set `og:image` themselves: their `openGraph` would
  otherwise drop the inherited one.
- **Services:** Luke wants them from the GBP, but the Places API (New) does
  not return a profile's services (only the Business Profile API does, with
  owner access). So a record's optional `services` (from a `services` column
  in the lead CSV, `;`/`|`-separated) wins, and the trade list is the default.

### Client rating pages — /rate/<slug> (Dec 9, 2026)

The review link a client sends their customers (Luke's take on
giveratings.com). One table, `ratingPages` in `src/content/rating-pages.ts`;
a new client is one entry (business name, Google Place ID or review URL,
the owner's email(s), optional logo in `/public/rate/` and accent color).
5 stars → their Google review form. 1–4 → a private form whose answer
`src/lib/rating-feedback.ts` emails to the owner through GHL (upserting
the owner as a contact, no tags, and adding the feedback as a note); the
reviewer is never made a contact. **The feedback form keeps a "Leave a
Google review instead" link**: without it this is review gating, which
Google's policy forbids and Fynd's FAQ promises clients we don't do.
noindex (metadata + `X-Robots-Tag`), never linked. The `example` entry
renders in `next dev` only.

### Stageshow demos

`src/components/stageshow/kit/` is the stageshow skill's kit, vendored
as-is (ESLint ignores it); `fynd.css` beside it is Fynd's look for it.
Demos are built with the `/stageshow` skill (`~/.claude/skills/stageshow`)
and filmed with its `scripts/film.mjs` against the dev server; each demo
keeps a `REHEARSAL.md` beside it. The first is `WatchJudgeDemo` on /watch.
Every studio and figure in a demo is fictional and captioned as such.

`src/lib/ghl.ts` is still stubbed and marked `TODO(integration)`. See
`progress.md` for the full state.

### Traps worth knowing

- `--text-muted` (#8A93A6) **fails WCAG AA** on white (3.09:1) and Fynd Gray
  (2.80:1). Use `text-ink-soft` (#5A6478) for anything readable. Fynd Green and
  Fynd Orange have the same problem as small text on white.
- Scroll reveals (`Reveal`, `.js-reveal`) are progressive enhancement: markup
  renders visible, the hidden start state sits behind
  `@media (scripting: enabled)`. Don't swap in a motion library that SSRs
  `opacity: 0` — it breaks the no-JS requirement and causes hydration mismatches.
- Deadline strings are formatted in a fixed timezone (`offer.timeZone`) so the
  server and client agree.

<!-- END:fynd-project-rules -->

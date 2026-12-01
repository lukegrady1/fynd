# Build: Trade Website Mockups (Plumbing / HVAC / Electrical)

**Deadline: today.** About 300 cold texts go out today. Each lead who replies gets a link to a personalized website mockup at `/mockup/<slug>` on this site. Ship the smallest version that works first (Phase 1), then polish.

Read this whole file before writing any code. Then inspect the repo (framework, router, styling, hosting, existing brand components) and adapt the plan to what's already here. Don't add new frameworks. If something here conflicts with how the repo works, follow the repo's conventions and tell me what you changed.

---

## What we're building

- **One master template** (`MasterMockup`) rendered at `/mockup/[slug]`, with three **trade configs**: `plumbing`, `hvac` and `electrical`. Don't build three separate sites.
- An **import script** that turns my scraped Google Maps lead CSV into one mockup record per business.
- **Live Google Business Profile data on every page:** their real GBP photos, rating, review count and reviews, fetched from the Google Places API (New) using their `place_id`.
- An **export CSV** I can import into GoHighLevel so each contact has a `mockup_url` custom field. The GHL AI bot sends that link when a lead replies.

## Hard requirements

1. **Use the business's own GBP photos.** This is the most important requirement. The hero and gallery must use their Google Business Profile photos. Only fall back to stock trade photos when they have fewer than 3.
2. **Never invent facts.** No made-up reviews, testimonials, "years in business", "jobs completed", licenses, awards or stats. Show reviews and ratings only if Google returns them. Hide any section whose data is missing.
3. **Every mockup is `noindex, nofollow`** (meta tag + `X-Robots-Tag` header), and mockups are excluded from the sitemap.
4. **Mobile first.** Almost everyone will open this from a text on their phone. It has to look great at 390px wide and load fast.
5. **Link preview image.** Each mockup needs an Open Graph image (1200×630) so the text shows a rich preview: their business name, a GBP photo and "Your new website".
6. **Google API key stays server-side.** Never send it to the browser.

---

## Google data: how and what to store

Google's Places terms only allow storing the **`place_id`** permanently. Don't download or store their photos, reviews or ratings. **Fetch them live at render time** from the Places API (New).

**Place Details** (server-side):
```
GET https://places.googleapis.com/v1/places/{PLACE_ID}
Headers:
  X-Goog-Api-Key: $GOOGLE_MAPS_API_KEY
  X-Goog-FieldMask: id,displayName,nationalPhoneNumber,formattedAddress,addressComponents,rating,userRatingCount,reviews,photos,regularOpeningHours,googleMapsUri,businessStatus
```

**Photos.** For each of the first 6 entries in `photos[]`:
```
GET https://places.googleapis.com/v1/{photo.name}/media?maxWidthPx=1600&skipHttpRedirect=true&key=$GOOGLE_MAPS_API_KEY
→ { "photoUri": "https://lh3.googleusercontent.com/..." }
```
Fetch all photos in parallel and use `photoUri` as the `<img src>`. Show photo attribution in small text (from `photo.authorAttributions[].displayName`). Put a "Photos & reviews from Google" note in the footer.

**Reviews.** The API returns up to 5. Use `authorAttribution.displayName`, `rating`, `text.text` and `relativePublishTimeDescription`. Show only 4–5★ reviews that have text. If none qualify, hide the section.

**Fallbacks and resilience:**
- If the Places call fails or times out (set a ~4s timeout), the page must still render using the stored name/phone/city and stock trade photos. Log the error. Never return a 500 to a lead.
- Dedupe concurrent calls per request. A short in-memory or request-level cache is fine. Don't persist Google content to disk or a database.
- Cost is roughly $0.05–0.10 per page view, which is fine at our volume.

**`place_id`:** every row in the CSV already has one, so no lookup is needed. If Place Details returns `businessStatus: CLOSED_PERMANENTLY`, render the 404 "preview expired" page.

---

## Lead import

**Input:** `data/leads.csv` (I'll put it there). It has **1,179 rows**, all with no website. Exact columns:

```
name, category, phone, website, address, rating, review_count, place_id, maps_url, search, carrier_type, carrier_name, is_mobile
```

Example row:
```
Jack Frost HVAC LLC, Air conditioning repair service, +19043033981, , , 4.9, 119, ChIJvVUxMDev5YgRjKxp5EooZmI, https://www.google.com/maps/place/...!3d30.2812594!4d-81.6576015..., hvac contractor Jacksonville FL, mobile, ..., Yes
```

**Facts about this data. Handle them exactly like this:**
- **`place_id` is filled on every row and unique.** No Text Search lookup is needed.
- **`phone` is already E.164 and every row is a verified mobile** (`is_mobile = Yes`). No carrier lookup is needed.
- **Don't use `category` for the trade.** 408 rows say "General contractor" and 50 say "Services". **Get the trade from `search`**, which always looks like `"<trade> <City> <ST>"`. The prefix is `plumber` (318 rows), `electrician` (437) or `hvac contractor` (424). Override it only when the **name** clearly names a different trade: "plumb" → plumbing; "hvac", "heating", "air", "cooling", "furnace" → hvac; "electric" → electrical. About 27 rows conflict this way.
- **Get city and state from `search`** (regex `^(plumber|electrician|hvac contractor)\s+(.+)\s+([A-Z]{2})$`, which parses every row). Don't use `address`: it's blank or has no street (service-area business) for 79 rows. There are 232 unique cities across NC, GA, SC, FL, VA, NJ, NY, PA, MD, DE and AL.
- **Lat/lng** can be parsed from `maps_url` (`!3d<lat>!4d<lng>`). Store them; they're optional.
- **Rating:** 111 rows have no rating and 343 have fewer than 5 reviews. Show the hero rating badge **only if `userRatingCount ≥ 3`** (use the live Google value, falling back to the CSV).
- **60 names are ALL CAPS.** Title-case them, but keep acronyms like HVAC, AC, LLC, A/C, A&B and Roman numerals in caps. Strip the trailing ", LLC", ", Inc.", "Inc", "LLC" for display.
- **Skip** rows where `category` is `Store`, `Car repair and maintenance service`, `Manufacturer` or `Association / Organization` (about 10 rows).
- **5 phone numbers appear twice.** Build a mockup for each place, but in the GHL export keep one row per phone (the one with more reviews) and log the dropped ones.

**Script:** `scripts/build-mockups.ts` (run with `npx tsx scripts/build-mockups.ts`):

1. Parse the CSV (handle quoted commas and a UTF-8 BOM).
2. Apply the rules above (skips, trade, city/state, name cleanup).
3. **Slug:** `kebab(cleanName)-kebab(city)` (e.g. `jack-frost-hvac-jacksonville`). Strip punctuation, and add `-2`, `-3` on collisions. Slugs must stay the same if the script is re-run: look up existing records by `place_id` first.
4. **Write the record** (see the data model). This is idempotent: re-running updates existing records and never duplicates.
5. **Export** `out/ghl-import.csv` with the columns `phone` (E.164, the match key for existing GHL contacts), `company_name`, `city`, `state`, `trade`, `place_id` and `mockup_url` (full absolute URL from the `SITE_URL` env var).
6. Print a summary: totals by trade and state, skipped rows and why, dropped duplicate phones, and 6 sample URLs to open first (2 per trade, including one with few reviews).

### Data model

The default for today is **one JSON file per mockup** at `data/mockups/<slug>.json`, committed to the repo. That means no database to set up. If the repo already uses Supabase or another DB, use that instead.

```ts
type Mockup = {
  slug: string;
  placeId: string;
  trade: 'plumbing' | 'hvac' | 'electrical';
  businessName: string;    // from CSV, cleaned (title case if the CSV is ALL CAPS)
  phone: string;           // display format (555) 555-5555
  phoneE164: string;
  city: string;
  state: string;
  lat?: number;
  lng?: number;
  csvRating?: number;      // fallback only; prefer live Google values
  csvReviewCount?: number;
  variant: number;         // 0–2, picks copy variant; hash(slug) % 3
  createdAt: string;
};
```

**Service areas (Phase 1):** there are 232 cities, too many for a hand-made nearby-towns list today. Show "Proudly serving {City}, {ST} & surrounding areas" and don't list specific towns. We don't know which towns they actually serve.

---

## Copy: templated, not AI (for today)

Don't call an LLM for Phase 1. Write strong copy templates per trade with merge fields (`{name}`, `{city}`, `{state}`, `{phone}`), with **3 variants** per section chosen by `variant` so the mockups don't all read the same. All copy should be generic and true for any business in that trade. No specific claims.

Each trade config (`trades/plumbing.ts`, `trades/hvac.ts`, `trades/electrical.ts`) exports:
- `label`, `accentColor`, `heroHeadlines[3]`, `heroSubheads[3]`, `aboutParagraphs[3]`
- `services`: 6–8 items with a name, a one-line blurb and a lucide icon. For example, plumbing: drain cleaning, water heaters, leak repair, toilet & faucet repair, sewer lines, repiping, emergency plumbing. HVAC: AC repair, AC installation, furnace repair, heat pumps, maintenance plans, ductwork, indoor air quality. Electrical: panel upgrades, outlets & switches, lighting, EV chargers, generators, rewiring, troubleshooting.
- `faq`: 5 generic Q&As (e.g. "Do you offer emergency service?" should be answered as "Call us at {phone} to check availability", not as a promise).
- `stockPhotos`: 6 fallback image paths in `public/mockup-stock/<trade>/`. If no stock images exist yet, use tasteful solid/gradient placeholders and **tell me** so I can drop images in.

---

## Page: `/mockup/[slug]`

Sections, in order (hide any with no data):

1. **Preview banner** (sticky, thin, top): "👋 Preview built for **{name}** by Fynd · **Claim this site →**". The CTA links to `CLAIM_URL` (env var).
2. **Header:** business name (styled text, no logo needed), click-to-call phone button, "Get a Free Quote" button.
3. **Hero:** first GBP photo as the background with a dark gradient overlay, headline and subhead (with `{city}`), ★ rating badge "4.8 ★ · 112 Google reviews" (only if it exists), call and quote buttons.
4. **Quote form:** name, phone, service (dropdown from trade services), message. **On submit, don't send anything.** Show: "This is a preview. Claim this site and requests like this go straight to your phone." with a Claim button. This is a sales moment.
5. **Services grid** from the trade config.
6. **About:** templated paragraph plus a GBP photo.
7. **Gallery:** remaining GBP photos (up to 6) in a responsive grid with attribution.
8. **Reviews:** real Google reviews (cards with name, stars, text, relative date) plus a "See all reviews on Google" link to `googleMapsUri`.
9. **Service area:** "Proudly serving {City}, {ST} & surrounding areas" with a simple map-pin graphic.
10. **FAQ** accordion.
11. **Final CTA band:** "Need a {trade label} in {city}? Call {phone}".
12. **Footer:** name, phone, city, hours (if Google returns them), "Photos & reviews from Google", small "Site preview by Fynd".
13. **Mobile sticky bottom bar:** Call + Free Quote.

**Design:** clean, modern, contractor-bold. Strong type, high contrast, generous spacing, rounded cards, subtle reveal animations (respect `prefers-reduced-motion`). Each trade's accent color gets used for buttons and highlights. It should look like a $3k contractor site, not a template.

**Metadata:** `<title>{name} | {Trade label} in {city}, {state}</title>`, noindex, and the OG image route (`/mockup/[slug]/opengraph-image` if Next.js; otherwise an equivalent API route rendering with `@vercel/og`/Satori). The OG image uses the first GBP photo, the business name and "Your new website is ready 👀". Fall back to an accent-color background if there's no photo.

**404:** an unknown slug gets a friendly "This preview has expired" page with a link to the main site.

---

## Env vars

```
GOOGLE_MAPS_API_KEY=   # Places API (New) enabled, billing on; restrict the key to the Places API
SITE_URL=              # e.g. https://<our-domain>, used for mockup_url and OG absolute URLs
CLAIM_URL=             # where "Claim this site" goes (checkout / VSL page)
```
Add these to `.env.example` and tell me exactly what to set in the hosting dashboard.

---

## Order of work (Phase 1 = must ship today)

**Phase 1:**
1. Inspect the repo and confirm the plan (2–3 lines, then go; don't wait for approval unless something is blocking).
2. Trade configs + `MasterMockup` page rendering from a hardcoded sample record.
3. Live Places integration (details + photos + reviews) with fallbacks.
4. Import script → `data/mockups/*.json` + `out/ghl-import.csv`.
5. OG image, noindex, 404.
6. Build passes locally, then deploy. Give me 5 live sample URLs (mix of trades, including one with few or no GBP photos to check the fallback).

**Phase 2 (only after Phase 1 is live):**
- View tracking: on first view, POST to a GHL inbound webhook (`GHL_WEBHOOK_URL`) with slug/phone so I know who opened it.
- Optional AI-written About copy per business (Claude API) from the GBP data.
- Expire mockups after 30 days.

## Done when

- [ ] `npx tsx scripts/build-mockups.ts` runs on the real CSV without errors and prints the summary
- [ ] `out/ghl-import.csv` exists with absolute `mockup_url`s for every included lead
- [ ] A sample mockup per trade shows **that business's real GBP photos**, rating and reviews
- [ ] A lead with 0–2 GBP photos still looks good (stock fallback)
- [ ] The page still renders if the Google API is down (test with a bad key)
- [ ] It looks right at 390px wide and on desktop; Lighthouse mobile performance is 85+
- [ ] Pasting a mockup URL into iMessage shows the OG preview
- [ ] `noindex` is present; the API key is not in any client bundle (`grep` the build output)
- [ ] Deployed, with sample URLs sent to me

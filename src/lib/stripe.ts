import "server-only";

import Stripe from "stripe";

import {
  anchorDayOrdinal,
  easternMidnight,
  formatAnchor,
  nextBillingAnchor,
} from "./billing-anchor";
import type { Offer, OfferSlug } from "./offers";

/**
 * Stripe Checkout boundary.
 *
 * All Stripe knowledge stays behind `createCheckoutSession` so the billing
 * provider remains swappable — GHL native billing is the documented
 * alternative.
 *
 * BILLING SHAPE: full price up front, extended first period. The customer
 * pays $97 at checkout and that payment carries them to the next billing day
 * — the 1st or the 15th, whichever falls first on or after one month from
 * signup. After that it is $97/month on that day. First periods run 28-46
 * days and nothing is prorated in either direction: the extra days are given
 * away on purpose, in exchange for collecting a whole month on day one.
 *
 * MECHANISM: this is TWO operations, not one.
 *
 *   1. A `payment` mode Checkout Session collects $97 and saves the card
 *      (`setup_future_usage: "off_session"`).
 *   2. `ensureSubscription` then creates the subscription against that saved
 *      card, with a trial running to the anchor so the first recurring charge
 *      lands on the billing day.
 *
 * Subscription mode was tried first and rejected on wording. It can only
 * produce this shape via a trial, and Checkout then derives "Try …", "N days
 * free" and a "Pay and start trial" button from that trial — none of which
 * can be overridden, and "free" is untrue when $97 was just collected.
 * (`billing_cycle_anchor` cannot do it at all: Stripe refuses
 * `proration_behavior: "none"` in a session carrying a one-time price.)
 * Payment mode has no trial, so the page reads "$97.00 … Pay".
 *
 * The cost of splitting it is a window where the customer has paid and has no
 * subscription. `ensureSubscription` is therefore called from BOTH the
 * `checkout.session.completed` webhook and the success page, and is safe to
 * call any number of times — see its own comment for how.
 */

import type { CancelPath, OneTimeProduct, Plan } from "./stripe-plans";
export type { OneTimeProduct, Plan };

export type CheckoutRequest = {
  /** GHL contact id, carried into Stripe metadata. */
  cid: string | null;
  plan: Plan;
  origin: string;
  /** Overrides the plan's own cancel page — see `CANCEL_PATHS`. */
  cancelPath?: CancelPath;
  /** Set when the session comes from a permanent /offer/<slug> link. */
  offer?: OfferSlug;
};

export type CheckoutResult =
  | { status: "ok"; url: string }
  | { status: "unconfigured"; missing: string[] }
  | { status: "error"; message: string };

/**
 * The plans. Same billing shape for all — a one-time charge today that
 * carries the customer to the anchor, then a subscription from the anchor —
 * so a plan is a name, what today's charge is, and the recurring price to
 * hang the subscription on.
 *
 * They differ only in today's charge. The review plan collects one month
 * ($97) up front. The website plan collects $249, which is the website
 * build plus that same first period, and then continues on the SAME $97
 * recurring price — the site is paid for once, the reviews are what recurs.
 *
 * `firstCents` is the inline one-time item; `recurringCents` must match the
 * recurring Stripe price and is only used for the wording on the checkout
 * page, since the amount itself lives on the price.
 *
 * The price id has a live default so checkout works with only the secret
 * key set; the env var exists to point a test deploy at a test-mode price.
 */
const REVIEW_PRICE_ID =
  process.env.STRIPE_PRICE_REVIEW_97 ?? "price_1U95IV3sJGpur4VmHm1ixoq5";
/** "Fynd Profile Management", $297/month (prod_VYZPspD1a8m69f, live). */
const MANAGE_PRICE_ID =
  process.env.STRIPE_PRICE_MANAGE_297 ?? "price_1UXSGn3sJGpur4VmLI0FgTYY";
/**
 * The same product at $349/month (live; created Dec 9, 2026, labelled
 * "Management $349/month (offer link)"), for /offer/manage-349.
 */
const MANAGE_349_PRICE_ID =
  process.env.STRIPE_PRICE_MANAGE_349 ?? "price_1Ukvg93sJGpur4Vmt0unpUpF";
/**
 * "Fynd Review System", $97/month (prod_VYxk6Dd18aIZZH, live): the same
 * $97 as REVIEW_PRICE_ID on its own product, for the free trial only. A
 * subscription-mode Checkout prints the product's description in its order
 * summary, and the shared product's ("Billed monthly on the 1st or the
 * 15th. Your first payment today covers you until then.") is the other
 * plans' policy, not the trial's. This product's reads: "Your 7-day free
 * trial starts now and your card is saved. 7 days later it's $97/month,
 * billed on that day each month." (Luke, Nov 3, 2026; no "cancel any
 * time" and no "cancel before then", by his ask). Edit it in the
 * Dashboard, on this product, not the shared one.
 */
const TRIAL_PRICE_ID =
  process.env.STRIPE_PRICE_REVIEW_TRIAL_97 ?? "price_1UXpoj3sJGpur4Vmoxs6fwsk";

/**
 * "Fynd Website Hosting", $47/month (prod_VeHwDoaGQoaIul, live; created Nov
 * 17, 2026). Hosting only, for a website customer who drops the Review
 * System (the $97 includes hosting with this fee waived; /website says so).
 * Not sold at checkout yet: move the customer's subscription onto this
 * price in the Dashboard.
 *
 * Despite the name, this price is $97/month (nickname "Hosting
 * $97/month"). Two hand-made subscriptions sit on it and stay there (Luke,
 * Dec 4, 2026). website-hosting (/offer/website) is retired, not deleted;
 * the $47 website is WEBSITE_47_PRICE_ID below.
 */
export const HOSTING_PRICE_ID =
  process.env.STRIPE_PRICE_HOSTING_47 ?? "price_1UczME3sJGpur4VmhHoaV6rm";

/**
 * "Fynd Website", $47/month (prod_VkUvYwdmOLrzpg, live; created Dec 4,
 * 2026): the website with no build fee, sold by website-monthly.
 */
const WEBSITE_47_PRICE_ID =
  process.env.STRIPE_PRICE_WEBSITE_47 ?? "price_1Uizw13sJGpur4Vmc2ekCvVe";

const PLANS: Record<
  Plan,
  {
    name: string;
    /**
     * "anchored": the shape above — a month paid today in payment mode,
     * carried to the 1st/15th anchor, the subscription made afterwards.
     * "same-day": a plain subscription-mode Checkout on the recurring
     * price — charged today, then on this day each month, Stripe making
     * the subscription itself. No trial, so Checkout's wording is plain
     * "$X per month" and "Subscribe", which is true.
     */
    billing: "anchored" | "same-day";
    /** Charged at checkout. Covers today through the anchor. */
    firstCents: number;
    /** What the subscription bills from the anchor. */
    recurringCents: number;
    /** Product description on the checkout line item. */
    describe: (anchorLabel: string, recurringLabel: string) => string;
    priceId: string | undefined;
    cancelPath: string;
    /** Where Stripe sends them once paid. */
    successPath: string;
    /** `source` in the session metadata, when not from an offer link. */
    source: string;
  }
> = {
  "review-system": {
    name: "Fynd Review System",
    billing: "anchored",
    firstCents: 9700,
    recurringCents: 9700,
    describe: (anchorLabel, recurringLabel) =>
      `Your first period, today through ${anchorLabel}. Continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: REVIEW_PRICE_ID,
    // The Review System's own page is /reviews now; the homepage is a hub.
    cancelPath: "/reviews",
    successPath: "/onboarding",
    source: "reviews-page",
  },
  "website-reviews": {
    name: "Fynd Website + Reviews",
    billing: "anchored",
    firstCents: 24900,
    recurringCents: 9700,
    describe: (anchorLabel, recurringLabel) =>
      `Your website build, plus the Review System today through ${anchorLabel}. The Review System continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: REVIEW_PRICE_ID,
    cancelPath: "/website",
    successPath: "/onboarding",
    source: "website-page",
  },
  /**
   * The website on its own, then hosting (Luke, Nov 17, 2026): $249 today
   * for the build (which also covers hosting until the anchor), then the
   * $47/month "Fynd Website Hosting" price from the next 1st or 15th at
   * least a month out. The same anchored shape as Website + Reviews.
   */
  "website-hosting": {
    name: "Fynd Website + Hosting",
    billing: "anchored",
    firstCents: 24900,
    recurringCents: 4700,
    describe: (anchorLabel, recurringLabel) =>
      `Your website build, with hosting included today through ${anchorLabel}. Hosting continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: HOSTING_PRICE_ID,
    cancelPath: "/website",
    successPath: "/onboarding",
    source: "website-hosting",
  },
  /**
   * The website for $47 a month, no build fee (Luke, Dec 4, 2026: "just $47
   * a month. No upfront costs"). Same-day billing on its own $47 price:
   * $47 today, then on this day each month. Gets the website onboarding
   * steps and the `fynd-website-paid` tag, like website-hosting.
   */
  "website-monthly": {
    name: "Fynd Website",
    billing: "same-day",
    firstCents: 4700,
    recurringCents: 4700,
    describe: (anchorLabel, recurringLabel) =>
      `Your first month, today through ${anchorLabel}. Continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: WEBSITE_47_PRICE_ID,
    cancelPath: "/website",
    successPath: "/onboarding",
    source: "website-monthly",
  },
  /**
   * Full profile management, $297/month on its own recurring price.
   * SAME-DAY billing (Luke, Nov 3, 2026, matching the /manage copy
   * "charged today, then on the same day each month"): a subscription-mode
   * Checkout, $297 today and on this day monthly, no anchor. Lands on
   * /manage/welcome, not /start/welcome — the review onboarding form does
   * not apply.
   */
  "gbp-management": {
    name: "Fynd Profile Management",
    billing: "same-day",
    firstCents: 29700,
    recurringCents: 29700,
    describe: (anchorLabel, recurringLabel) =>
      `Your first month, today through ${anchorLabel}. Continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: MANAGE_PRICE_ID,
    cancelPath: "/manage",
    successPath: "/onboarding",
    source: "manage-page",
  },
  /** gbp-management at $349 instead of $297 (Luke, Dec 9, 2026); nothing else differs. */
  "gbp-management-349": {
    name: "Fynd Profile Management",
    billing: "same-day",
    firstCents: 34900,
    recurringCents: 34900,
    describe: (anchorLabel, recurringLabel) =>
      `Your first month, today through ${anchorLabel}. Continues as a ${recurringLabel}/month subscription on ${anchorLabel}.`,
    priceId: MANAGE_349_PRICE_ID,
    cancelPath: "/manage",
    successPath: "/onboarding",
    source: "manage-349",
  },
};

/** "$97.00" — cents are load-bearing here; "$97" reads like an estimate. */
const priceLabel = (cents: number) => `$${(cents / 100).toFixed(2)}`;

const isPlan = (value: unknown): value is Plan =>
  typeof value === "string" && value in PLANS;

/**
 * Only the secret key is required; the price has a default above.
 *
 * There is no webhook route: subscription state is not tracked in the app yet,
 * so nothing here reacts to renewals, failed payments or cancellations. Stripe
 * still bills correctly on its own — but the site cannot tell you whether a
 * given customer is currently paying. Add the receiver back before anything
 * depends on knowing that.
 */
const requiredEnv = ["STRIPE_SECRET_KEY"] as const;

export const missingStripeEnv = () =>
  requiredEnv.filter((key) => !process.env[key]);

/** Lazy so importing this module never throws when the key is absent. */
let client: Stripe | null = null;

const stripe = () => {
  if (!client) {
    client = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return client;
};

/**
 * Creates a subscription Checkout Session and returns its hosted URL.
 *
 * Not a custom card form on purpose — Checkout handles SCA, wallets and Apple
 * Pay, which matters a lot given this page is opened on a phone while the
 * prospect is still on the call.
 */
export const createCheckoutSession = async (
  req: CheckoutRequest,
): Promise<CheckoutResult> => {
  const missing = missingStripeEnv();
  if (missing.length > 0) {
    return { status: "unconfigured", missing };
  }

  const plan = PLANS[req.plan];
  if (!plan.priceId) {
    return { status: "unconfigured", missing: [`price id for ${req.plan}`] };
  }
  if (plan.billing === "same-day") return createSameDayCheckoutSession(req, plan.priceId);
  const FIRST_LABEL = priceLabel(plan.firstCents);
  const RECURRING_LABEL = priceLabel(plan.recurringCents);

  // Shared by the session and the subscription: the session's copy is read by
  // checkout.session.completed, the subscription's by every later billing
  // event, which never sees the session. `plan` is what ensureSubscription
  // reads to pick the recurring price.
  const metadata = {
    ghl_contact_id: req.cid ?? "",
    source: req.offer ? `offer-${req.offer}` : plan.source,
    plan: req.plan,
    ...(req.offer ? { offer: req.offer } : {}),
  };

  try {
    const anchor = nextBillingAnchor();
    const anchorLabel = formatAnchor(anchor);

    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      // A Customer is required to hang the subscription off afterwards;
      // payment mode does not create one on its own.
      customer_creation: "always",
      payment_intent_data: {
        // What makes the card reusable for the subscription. It also makes
        // Checkout print its own "…and future payments" consent line, which
        // is the authorisation for that later billing.
        setup_future_usage: "off_session",
        metadata,
      },
      line_items: [
        {
          quantity: 1,
          // Inline rather than a stored Price: the description names the
          // period end, which differs per customer.
          price_data: {
            currency: "usd",
            unit_amount: plan.firstCents,
            product_data: {
              name: plan.name,
              description: plan.describe(anchorLabel, RECURRING_LABEL),
            },
          },
        },
      ],
      // The anchor is carried on the session so the webhook and the success
      // page both build the same subscription. Recomputing it later would
      // drift for anyone who pays either side of midnight.
      metadata: { ...metadata, billing_anchor: String(anchor) },
      custom_text: {
        submit: {
          message: `${FIRST_LABEL} is due today and covers you through ${anchorLabel}. It then continues as a ${RECURRING_LABEL}/month subscription, billed on the ${anchorDayOrdinal(anchor)}. Cancel any time.`,
        },
      },
      success_url: `${req.origin}${plan.successPath}?session_id={CHECKOUT_SESSION_ID}`,
      // Backing out lands on the plain page, exactly as a first visit sees
      // it: no "Still deciding?" note, no tab switch (Luke, Nov 3, 2026).
      cancel_url: `${req.origin}${req.cancelPath ?? plan.cancelPath}`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return { status: "error", message: "Stripe returned no checkout URL." };
    }

    return { status: "ok", url: session.url };
  } catch (error) {
    const message =
      error instanceof Stripe.errors.StripeError
        ? `${error.type}: ${error.message}`
        : error instanceof Error
          ? error.message
          : "Unknown Stripe error.";

    console.error("[stripe] checkout session failed:", message);
    return { status: "error", message };
  }
};

/**
 * "Charged today, then on the same day each month" — the /manage shape.
 *
 * One operation: a subscription-mode Checkout on the plan's recurring
 * price with no trial. Stripe collects the first month at checkout,
 * creates the subscription itself and renews it on this calendar day
 * monthly. Checkout prints "$297.00 per month" and the product's own
 * description (set in the Dashboard on "Fynd Profile Management":
 * "Charged today, then on the same day each month. Cancel any time."),
 * and the button says "Subscribe" — all true here, which is why
 * subscription mode is fine for this plan and not for the anchored ones.
 *
 * `ensureSubscription` sees `mode: "subscription"` and creates nothing;
 * it tags the subscription with the session id once so the webhook's
 * `checkout_completed` fires once.
 */
const createSameDayCheckoutSession = async (
  req: CheckoutRequest,
  priceId: string,
): Promise<CheckoutResult> => {
  const plan = PLANS[req.plan];
  const recurringLabel = priceLabel(plan.recurringCents);

  const metadata = {
    ghl_contact_id: req.cid ?? "",
    source: req.offer ? `offer-${req.offer}` : plan.source,
    plan: req.plan,
    billing: "same-day",
    ...(req.offer ? { offer: req.offer } : {}),
  };

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: { metadata },
      metadata,
      custom_text: {
        submit: {
          message: `${recurringLabel} is charged today, then on this day each month. Cancel any time.`,
        },
      },
      success_url: `${req.origin}${plan.successPath}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.origin}${req.cancelPath ?? plan.cancelPath}`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return { status: "error", message: "Stripe returned no checkout URL." };
    }
    return { status: "ok", url: session.url };
  } catch (error) {
    const message = stripeErrorMessage(error);
    console.error("[stripe] same-day checkout session failed:", message);
    return { status: "error", message };
  }
};

export type DeferredCheckoutRequest = {
  offer: { slug: OfferSlug } & Extract<Offer, { billing: "deferred" }>;
  cid: string | null;
  origin: string;
  /** Overrides the plan's own cancel page — see `CANCEL_PATHS`. */
  cancelPath?: CancelPath;
};

export type DeferredCheckoutResult =
  | CheckoutResult
  /** The start date is too close or past; the link no longer sells this. */
  | { status: "closed" };

/**
 * A session must be finished at least this long before the start date, so
 * the subscription's trial always ends in the future when it is created.
 */
const DEFERRED_CUTOFF_SECONDS = 60 * 60;
/** Stripe's floor on `expires_at`. */
const MIN_SESSION_SECONDS = 30 * 60;
/** Stripe's ceiling on `expires_at`, less a minute of clock slack. */
const MAX_SESSION_SECONDS = 24 * 60 * 60 - 60;

/**
 * "Nothing today, everything on a fixed date" — the deferred offers in
 * `src/lib/offers.ts`.
 *
 * The plan's normal checkout, with the charge moved to the start date. A
 * `setup` mode Checkout Session saves the card and charges nothing. Then
 * `ensureSubscription` creates two things at once:
 *
 *   - a draft invoice for the plan's first charge ($249 on the website
 *     plan), set to finalize itself on the start date and charge the saved
 *     card, as one line, the same as the /website checkout;
 *   - the $97 subscription, trialing to the billing day that a checkout on
 *     the start date would have produced (November 1 -> December 1).
 *
 * Setup mode has no order summary, so the submit message under the button
 * is the whole of what they are agreeing to and has to state every amount
 * and date.
 *
 * The session's expiry is pulled in so it cannot be completed within an
 * hour of the start date; past that point the offer is "closed" and the
 * route sends people to the normal checkout instead.
 */
export const createDeferredCheckoutSession = async (
  req: DeferredCheckoutRequest,
): Promise<DeferredCheckoutResult> => {
  const missing = missingStripeEnv();
  if (missing.length > 0) return { status: "unconfigured", missing };

  const plan = PLANS[req.offer.plan];
  if (!plan.priceId) {
    return { status: "unconfigured", missing: [`price id for ${req.offer.plan}`] };
  }

  const start = easternMidnight(req.offer.startsOn);
  if (start === null) {
    return { status: "error", message: `offer ${req.offer.slug} has an invalid startsOn` };
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = Math.min(now + MAX_SESSION_SECONDS, start - DEFERRED_CUTOFF_SECONDS);
  if (expiresAt - now < MIN_SESSION_SECONDS) return { status: "closed" };

  // Exactly the plan's normal checkout, moved to the start date: the plan's
  // first charge ($249 on the website plan) is taken on `start` and carries
  // them to the next billing day on or after a month from then, where the
  // $97 subscription takes over. Same rule as nextBillingAnchor for a
  // checkout made on that day.
  const anchor = nextBillingAnchor(new Date(start * 1000));
  const startLabel = formatAnchor(start);
  const anchorLabel = formatAnchor(anchor);
  const firstLabel = priceLabel(plan.firstCents);
  const recurringLabel = priceLabel(plan.recurringCents);

  const message = `Nothing is charged today. Your card is saved and billed ${firstLabel} on ${startLabel}, which covers you through ${anchorLabel}. It then continues as a ${recurringLabel}/month subscription, billed on the ${anchorDayOrdinal(anchor)}. Cancel any time.`;

  // Everything ensureSubscription needs rides on the session, so editing
  // the offers table later never changes what an existing customer gets.
  const metadata = {
    ghl_contact_id: req.cid ?? "",
    source: `offer-${req.offer.slug}`,
    plan: req.offer.plan,
    offer: req.offer.slug,
    deferred_start: String(start),
    billing_anchor: String(anchor),
    first_cents: String(plan.firstCents),
    first_description: `${plan.name}. ${plan.describe(anchorLabel, recurringLabel).replace(" today ", " ")}`,
  };

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "setup",
      currency: "usd",
      payment_method_types: ["card"],
      // The subscription hangs off this Customer. Setup mode only creates
      // one when asked; the earlier one-off sessions did not, which is why
      // they needed a manual step afterwards.
      customer_creation: "always",
      setup_intent_data: {
        description: `${plan.name}: nothing today, first charge ${startLabel}`,
        metadata,
      },
      metadata,
      expires_at: expiresAt,
      custom_text: { submit: { message } },
      success_url: `${req.origin}${plan.successPath}?session_id={CHECKOUT_SESSION_ID}`,
      // Plain page, like the other offer links — see createCheckoutSession.
      cancel_url: `${req.origin}${req.cancelPath ?? plan.cancelPath}`,
    });

    if (!session.url) {
      return { status: "error", message: "Stripe returned no checkout URL." };
    }
    return { status: "ok", url: session.url };
  } catch (error) {
    const message = stripeErrorMessage(error);
    console.error("[stripe] deferred checkout session failed:", message);
    return { status: "error", message };
  }
};

const stripeErrorMessage = (error: unknown) =>
  error instanceof Stripe.errors.StripeError
    ? `${error.type}: ${error.message}`
    : error instanceof Error
      ? error.message
      : "Unknown Stripe error.";

/* ------------------------------------------------------------------ */

export type TrialCheckoutRequest = {
  offer: { slug: OfferSlug } & Extract<Offer, { billing: "trial" }>;
  cid: string | null;
  origin: string;
  /** Overrides the plan's own cancel page — see `CANCEL_PATHS`. */
  cancelPath?: CancelPath;
  /** False when the session comes from the page's own button, not the link. */
  fromLink?: boolean;
};

/**
 * The free trial — "nothing today, $97/month from day 8" — the /watch deal
 * (`billing: "trial"` in `src/lib/offers.ts`).
 *
 * The one place SUBSCRIPTION mode is right. The paid-first-period shape
 * above rejected it because Checkout derives "7 days free" and "Start
 * trial" wording from a trial, and that was untrue when $97 had just been
 * taken; here it is exactly true. So this is ONE operation: Checkout saves
 * the card and creates the subscription itself, trialing `days` days on
 * the plan's own recurring price, and Stripe bills $97 when the trial ends
 * and on that day each month after. No billing anchor: the first charge is
 * seven days after signup, not the 1st or 15th.
 *
 * `ensureSubscription` recognises these sessions by `mode: "subscription"`
 * and creates nothing — the subscription is already on the session — so the
 * webhook and the success page only record the customer.
 */
export const createTrialCheckoutSession = async (
  req: TrialCheckoutRequest,
): Promise<CheckoutResult> => {
  const missing = missingStripeEnv();
  if (missing.length > 0) return { status: "unconfigured", missing };

  const plan = PLANS[req.offer.plan];
  // The trial's own price (see TRIAL_PRICE_ID), not the plan's: same $97,
  // different product description on the checkout page.
  const priceId = TRIAL_PRICE_ID;

  const days = req.offer.days;
  const now = Math.floor(Date.now() / 1000);
  const firstChargeLabel = formatAnchor(now + days * 24 * 60 * 60);
  const recurringLabel = priceLabel(plan.recurringCents);

  // On the session and the subscription both: the session's copy is read by
  // checkout.session.completed, the subscription's by every later billing
  // event. `billing: "trial"` is what tells the rest of the app which shape
  // this is; `plan` keeps the GHL tag and the welcome page the review
  // system's.
  const metadata = {
    ghl_contact_id: req.cid ?? "",
    source: req.fromLink === false ? "watch-page" : `offer-${req.offer.slug}`,
    plan: req.offer.plan,
    offer: req.offer.slug,
    billing: "trial",
    trial_days: String(days),
  };

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: days,
        metadata,
      },
      // The card is taken now so the first charge on day 8 just happens;
      // without it Stripe would have to cancel or pause when the trial ends.
      payment_method_collection: "always",
      metadata,
      custom_text: {
        submit: {
          message: `Nothing is charged today. Your ${days}-day free trial starts now, and your card is saved. From ${firstChargeLabel} it is ${recurringLabel}/month, billed on that day each month.`,
        },
      },
      success_url: `${req.origin}${plan.successPath}?session_id={CHECKOUT_SESSION_ID}`,
      // Plain page, like the other offer links — see createCheckoutSession.
      cancel_url: `${req.origin}${req.cancelPath ?? plan.cancelPath}`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return { status: "error", message: "Stripe returned no checkout URL." };
    }
    return { status: "ok", url: session.url };
  } catch (error) {
    const message = stripeErrorMessage(error);
    console.error("[stripe] trial checkout session failed:", message);
    return { status: "error", message };
  }
};

/* ------------------------------------------------------------------ */

/**
 * One-off products. A single `payment` mode session, the card NOT saved for
 * later, and nothing that follows: no subscription, no trial, no anchor.
 * `ensureSubscription` recognises these sessions by the `billing: "one-time"`
 * metadata and returns without creating anything — that guard is the only
 * thing standing between a $99 purchase and a $97/month subscription,
 * because an unknown `plan` otherwise falls back to the review system.
 */
const ONE_TIME: Record<
  OneTimeProduct,
  {
    name: string;
    cents: number;
    /** Product description on the checkout line item. */
    description: string;
    /** The page that sells it; where a backed-out checkout returns. */
    path: string;
    /** Where Stripe sends them once paid. */
    successPath: string;
    /** Where the session came from, in metadata. */
    source: string;
  }
> = {
  "gbp-optimization": {
    name: "Fynd Profile Optimization",
    cents: 9900,
    description:
      "A one-time optimization of your Google Business Profile, done by a person. Nothing recurring.",
    path: "/optimize",
    successPath: "/onboarding",
    source: "optimize-page",
  },
  /**
   * The website build on its own, $249 once (Luke, Nov 3, 2026): the
   * add-on /manage sells, and fynnd.co/offer/website. Not the /website
   * page's $249 plan, which bundles the Review System and continues at
   * $97/month — that stays on `website-reviews`.
   */
  "website-build": {
    name: "Fynd Website Build",
    cents: 24900,
    description:
      "A complete website built for you, once. Hosting and updates are part of your plan after that. Nothing recurring.",
    path: "/manage",
    successPath: "/onboarding",
    source: "website-build",
  },
};

export type OneTimeCheckoutRequest = {
  /** GHL contact id, carried into Stripe metadata. */
  cid: string | null;
  product: OneTimeProduct;
  origin: string;
  /** Set when the session comes from a permanent /offer/<slug> link. */
  offer?: OfferSlug;
};

export const createOneTimeCheckoutSession = async (
  req: OneTimeCheckoutRequest,
): Promise<CheckoutResult> => {
  const missing = missingStripeEnv();
  if (missing.length > 0) {
    return { status: "unconfigured", missing };
  }

  const product = ONE_TIME[req.product];
  const label = priceLabel(product.cents);

  // `billing: "one-time"` is what ensureSubscription keys off. `product`
  // rather than `plan`, so nothing that reads `plan` can mistake this for a
  // subscription plan.
  const metadata = {
    ghl_contact_id: req.cid ?? "",
    source: req.offer ? `offer-${req.offer}` : product.source,
    product: req.product,
    billing: "one-time",
    ...(req.offer ? { offer: req.offer } : {}),
  };

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      // A customer record, so the purchase is findable by email in the
      // Dashboard later. No `setup_future_usage`: the card is used once and
      // Checkout prints no "future payments" consent line, which would be
      // untrue here.
      customer_creation: "always",
      payment_intent_data: { metadata },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: product.cents,
            product_data: {
              name: product.name,
              description: product.description,
            },
          },
        },
      ],
      metadata,
      custom_text: {
        submit: {
          message: `${label} once. Nothing recurring, nothing to cancel.`,
        },
      },
      success_url: `${req.origin}${product.successPath}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.origin}${product.path}`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return { status: "error", message: "Stripe returned no checkout URL." };
    }

    return { status: "ok", url: session.url };
  } catch (error) {
    const message = stripeErrorMessage(error);
    console.error("[stripe] one-time checkout session failed:", message);
    return { status: "error", message };
  }
};

/** True for sessions minted by `createOneTimeCheckoutSession`. */
const isOneTimeSession = (session: Stripe.Checkout.Session) =>
  session.metadata?.billing === "one-time";

export type OneTimeSession =
  | {
      status: "paid";
      product: OneTimeProduct;
      email: string | null;
      name: string | null;
      phone: string | null;
      ghlContactId: string | null;
    }
  | { status: "unpaid" }
  /** A real session, but not a one-time one. */
  | { status: "not-one-time" }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/**
 * What the thank-you page needs off a one-time session: whether it is paid,
 * and who paid. Reads only; the page writes the GHL contact from it as a
 * backstop to the webhook, the same way /start/welcome backstops the
 * subscription.
 */
export const readOneTimeSession = async (
  sessionId: string,
): Promise<OneTimeSession> => {
  if (missingStripeEnv().length > 0) return { status: "unconfigured" };

  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    if (!isOneTimeSession(session)) return { status: "not-one-time" };
    if (session.payment_status !== "paid") return { status: "unpaid" };

    const product = session.metadata?.product;
    if (!product || !(product in ONE_TIME)) {
      return {
        status: "error",
        message: `one-time session ${sessionId} carries unknown product ${product}`,
      };
    }

    return {
      status: "paid",
      product: product as OneTimeProduct,
      email: session.customer_details?.email ?? null,
      name: session.customer_details?.name ?? null,
      phone: session.customer_details?.phone ?? null,
      ghlContactId: session.metadata?.ghl_contact_id || null,
    };
  } catch (error) {
    // A made-up or mistyped id is "no such session", not an outage: the
    // thank-you page should say the payment wasn't found rather than show
    // the next steps to whoever pasted a bad link.
    if (
      error instanceof Stripe.errors.StripeInvalidRequestError &&
      error.code === "resource_missing"
    ) {
      return { status: "unpaid" };
    }
    const message = stripeErrorMessage(error);
    console.error("[stripe] readOneTimeSession failed:", message);
    return { status: "error", message };
  }
};

export type CheckoutIdentity =
  | {
      status: "ok";
      email: string;
      name: string | null;
      phone: string | null;
      metadata: Record<string, string>;
    }
  | { status: "unpaid" }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/**
 * Who just checked out, for the onboarding chat. Any session shape: paid
 * (`payment` mode), card saved (`setup` mode, deferred start), or a
 * subscription made by Checkout itself (trial, same-day), all of which
 * finish with `status: "complete"`. A missing or unfinished session is
 * "unpaid", so a stray link shows "we couldn't find that payment" rather
 * than a setup chat for nobody.
 */
export const readCheckoutIdentity = async (sessionId: string): Promise<CheckoutIdentity> => {
  if (missingStripeEnv().length > 0) return { status: "unconfigured" };
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    const settled =
      session.status === "complete" &&
      (session.payment_status === "paid" || session.payment_status === "no_payment_required");
    if (!settled) return { status: "unpaid" };
    const email = session.customer_details?.email;
    if (!email) return { status: "error", message: `session ${sessionId} has no email` };
    return {
      status: "ok",
      email,
      name: session.customer_details?.name ?? null,
      phone: session.customer_details?.phone ?? null,
      metadata: Object.fromEntries(
        Object.entries(session.metadata ?? {}).filter((e): e is [string, string] => typeof e[1] === "string"),
      ),
    };
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError && error.code === "resource_missing") {
      return { status: "unpaid" };
    }
    const message = stripeErrorMessage(error);
    console.error("[stripe] readCheckoutIdentity failed:", message);
    return { status: "error", message };
  }
};

/** The product's GHL tag and source, for the contact write. */
export const oneTimeGhl = (product: OneTimeProduct) => ({
  tag: product === "gbp-optimization" ? "fynd-gbp-paid" : product === "website-build" ? "fynd-website-paid" : `fynd-${product}-paid`,
  source: `Fynd checkout — ${ONE_TIME[product].name}`,
});

/** The page a one-time product belongs to, for the GHL events. */
export const oneTimePage = (product: OneTimeProduct): "optimize" | "website" =>
  product === "website-build" ? "website" : "optimize";

/* ------------------------------------------------------------------ */

export type EnsureResult =
  | { status: "created"; subscriptionId: string }
  | { status: "existing"; subscriptionId: string }
  /** A one-time purchase: there is no subscription to make. */
  | { status: "none" }
  | { status: "unpaid" }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/**
 * What a completed session says to build, read off the session itself.
 *
 * `trialEnd` null means start billing now. That only happens to a deferred
 * session completed after its start date, which the session's expiry is set
 * to prevent; it is handled rather than assumed so a late webhook retry
 * still produces a correct subscription instead of a Stripe error.
 */
type Billing =
  | { status: "unpaid" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      customer: string;
      paymentMethod: string;
      trialEnd: number | null;
      /** Deferred offers: the plan's first charge, on its own invoice. */
      firstInvoice: FirstInvoice | null;
      /** Legacy deferred sessions only — see ensureOneTimeItem. */
      oneTime: { cents: number; description: string } | null;
    };

type FirstInvoice = {
  cents: number;
  description: string;
  /** When it charges. Null means now: the session completed late. */
  finalizesAt: number | null;
};

/** Stripe refuses a trial_end that is not comfortably in the future. */
const TRIAL_MARGIN_SECONDS = 10 * 60;

const idOf = (value: string | { id: string } | null | undefined) =>
  typeof value === "string" ? value : (value?.id ?? null);

const readBilling = (session: Stripe.Checkout.Session): Billing => {
  const customer = idOf(session.customer);

  if (session.mode === "setup") {
    // Setup sessions never have payment_status "paid"; "complete" is the
    // evidence the card was saved.
    if (session.status !== "complete") return { status: "unpaid" };

    const setupIntent =
      typeof session.setup_intent === "string" ? null : session.setup_intent;
    const paymentMethod = idOf(setupIntent?.payment_method);
    const start = Number(session.metadata?.deferred_start);

    if (!customer || !paymentMethod || !start) {
      return {
        status: "error",
        message: `setup session ${session.id} complete but missing customer, payment method or deferred_start`,
      };
    }

    const now = Math.floor(Date.now() / 1000);
    const future = (at: number) => at > now + TRIAL_MARGIN_SECONDS;
    const firstCents = Number(session.metadata?.first_cents);

    if (firstCents > 0) {
      const anchor = Number(session.metadata?.billing_anchor);
      return {
        status: "ok",
        customer,
        paymentMethod,
        trialEnd: anchor && future(anchor) ? anchor : null,
        firstInvoice: {
          cents: firstCents,
          description: session.metadata?.first_description || "First payment",
          finalizesAt: future(start) ? start : null,
        },
        oneTime: null,
      };
    }

    // LEGACY: sessions minted 2026-10-23 before the switch to a separate
    // first invoice. They promised the first month on the start date plus a
    // one-time line. Remove this branch, the `oneTime` field and
    // ensureOneTimeItem once those sessions have expired (24h).
    const oneTimeCents = Number(session.metadata?.one_time_cents);
    return {
      status: "ok",
      customer,
      paymentMethod,
      trialEnd: future(start) ? start : null,
      firstInvoice: null,
      oneTime:
        oneTimeCents > 0
          ? {
              cents: oneTimeCents,
              description: session.metadata?.one_time_description || "One-time charge",
            }
          : null,
    };
  }

  // The one check that matters: never build a subscription off an unpaid
  // session. Reaching the success URL is not evidence of payment.
  if (session.payment_status !== "paid") return { status: "unpaid" };

  const paymentIntent =
    typeof session.payment_intent === "string" ? null : session.payment_intent;
  const paymentMethod = idOf(paymentIntent?.payment_method);

  if (!customer || !paymentMethod) {
    return {
      status: "error",
      message: `session ${session.id} paid but missing customer or payment method`,
    };
  }

  return {
    status: "ok",
    customer,
    paymentMethod,
    // Fall back to recomputing only if the session predates the metadata.
    trialEnd: Number(session.metadata?.billing_anchor) || nextBillingAnchor(),
    firstInvoice: null,
    oneTime: null,
  };
};

/**
 * LEGACY — only for setup sessions minted before `ensureFirstInvoice`; see
 * the note in readBilling. The deferred offer's one-time charge, as an
 * invoice item — created once.
 *
 * Tied to the subscription, so it lands on that subscription's next invoice:
 * the one at the end of the trial, on the start date. It has to be created
 * AFTER the subscription, because a trialing subscription issues a $0
 * invoice the moment it is created and an item that already existed would
 * be swept onto it and charged today.
 *
 * The exception is `subscriptionId` null, the late path where there is no
 * trial: then it is created first, unattached, and the subscription's first
 * invoice (charged immediately) picks it up.
 *
 * Idempotent the same two ways as the subscription: a metadata tag found by
 * listing (all items, not just pending ones, or a reload after the start
 * date would charge the build twice), plus an idempotency key.
 */
const ensureOneTimeItem = async (
  customer: string,
  sessionId: string,
  oneTime: { cents: number; description: string },
  subscriptionId: string | null,
) => {
  const items = await stripe().invoiceItems.list({ customer, limit: 100 });
  if (items.data.some((item) => item.metadata?.checkout_session_id === sessionId)) {
    return;
  }

  await stripe().invoiceItems.create(
    {
      customer,
      amount: oneTime.cents,
      currency: "usd",
      description: oneTime.description,
      ...(subscriptionId ? { subscription: subscriptionId } : {}),
      metadata: { checkout_session_id: sessionId },
    },
    { idempotencyKey: `item:${sessionId}` },
  );
};

/**
 * A deferred offer's first charge: a draft invoice that finalizes itself on
 * the start date and charges the saved card (Stripe attempts payment about
 * an hour after finalizing). One line, like the /website checkout.
 *
 * Separate from the subscription on purpose. The subscription's own first
 * invoice is at the anchor, a month later; an item attached to it would
 * land then, not on the start date.
 *
 * Idempotent like the rest: found by its metadata tag before creating, and
 * both creates carry idempotency keys. The line is only added while the
 * invoice is still a draft, so a reload after the charge never adds a
 * second one.
 */
const ensureFirstInvoice = async (
  customer: string,
  sessionId: string,
  paymentMethod: string,
  first: FirstInvoice,
) => {
  const invoices = await stripe().invoices.list({ customer, limit: 100 });
  const invoice =
    invoices.data.find((inv) => inv.metadata?.checkout_session_id === sessionId) ??
    (await stripe().invoices.create(
      {
        customer,
        collection_method: "charge_automatically",
        auto_advance: true,
        default_payment_method: paymentMethod,
        pending_invoice_items_behavior: "exclude",
        ...(first.finalizesAt !== null
          ? { automatically_finalizes_at: first.finalizesAt }
          : {}),
        metadata: { checkout_session_id: sessionId },
      },
      { idempotencyKey: `first-invoice:${sessionId}` },
    ));

  if (invoice.status !== "draft" || !invoice.id) return;

  // Stripe takes `invoice` or `customer` here, not both.
  const items = await stripe().invoiceItems.list({ invoice: invoice.id, limit: 10 });
  if (!items.data.some((item) => item.metadata?.checkout_session_id === sessionId)) {
    await stripe().invoiceItems.create(
      {
        customer,
        invoice: invoice.id,
        amount: first.cents,
        currency: "usd",
        description: first.description,
        metadata: { checkout_session_id: sessionId },
      },
      { idempotencyKey: `first-item:${sessionId}` },
    );
  }

  // Completed after the start date: charge now rather than never.
  if (first.finalizesAt === null) {
    await stripe().invoices.finalizeInvoice(invoice.id, { auto_advance: true });
  }
};

/**
 * Creates the subscription behind a paid Checkout Session — or returns the one
 * that already exists.
 *
 * Called from two places on purpose. The webhook is the reliable path: it
 * fires whether or not the customer's browser survives the redirect. The
 * success page is the backstop for the webhook being slow, misconfigured, or
 * not yet pointed at this deploy. Either can win.
 *
 * SAFE TO CALL REPEATEDLY, by two independent mechanisms:
 *
 *   - It first looks for a subscription already tagged with this session id,
 *     which is what makes it idempotent for good (a customer can reload the
 *     success page next week).
 *   - The create itself carries an idempotency key derived from the session
 *     id, which closes the much narrower race where the webhook and the page
 *     both look, both find nothing, and both create. Stripe's keys only last
 *     24 hours, hence the tag as well.
 *
 * A double-charge is not among the failure modes here — this call bills
 * nothing. The subscription's first invoice is at the anchor.
 *
 * Handles both kinds of session: `payment` mode (paid today, trial to the
 * anchor) and `setup` mode from a deferred offer (nothing paid; the first
 * charge on its own invoice dated to the start date, trial to the anchor a
 * month after it — see `ensureFirstInvoice`).
 */
export const ensureSubscription = async (
  sessionId: string,
): Promise<EnsureResult> => {
  if (missingStripeEnv().length > 0) return { status: "unconfigured" };

  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent", "setup_intent"],
    });

    // Before anything else. A one-time session has no `plan`, and the
    // fallback below would otherwise read it as the review system and hang
    // a $97/month subscription on a $99 purchase.
    if (isOneTimeSession(session)) return { status: "none" };

    // A subscription-mode session (the /watch trial, the /manage same-day
    // plan) made its own subscription; there is nothing to build. "created"
    // is reported once per session so the webhook's checkout_completed
    // fires once — the first caller to see the subscription marks it, the
    // next sees the mark.
    if (session.mode === "subscription") return nativeSubscription(session);

    const billing = readBilling(session);
    if (billing.status !== "ok") return billing;
    const { customer, paymentMethod, trialEnd, firstInvoice, oneTime } = billing;

    const existing = await stripe().subscriptions.list({
      customer,
      status: "all",
      limit: 100,
    });

    const already = existing.data.find(
      (sub) =>
        sub.metadata?.checkout_session_id === sessionId &&
        sub.status !== "incomplete_expired" &&
        sub.status !== "canceled",
    );

    // Checked on every call, not only on creation: a crash between the
    // subscription and the item must be healed by the next retry.
    if (already) {
      if (firstInvoice) await ensureFirstInvoice(customer, sessionId, paymentMethod, firstInvoice);
      if (oneTime) await ensureOneTimeItem(customer, sessionId, oneTime, already.id);
      return { status: "existing", subscriptionId: already.id };
    }

    // Sessions from before there were two plans carry no `plan`; they are
    // all the review system.
    const plan = PLANS[isPlan(session.metadata?.plan) ? session.metadata.plan : "review-system"];
    if (!plan.priceId) {
      return {
        status: "error",
        message: `session ${sessionId} paid for ${session.metadata?.plan} but no recurring price is configured for it`,
      };
    }

    if (oneTime && trialEnd === null) {
      await ensureOneTimeItem(customer, sessionId, oneTime, null);
    }

    // Makes the saved card the one invoices draw on; without it the renewal
    // has no payment method and fails.
    await stripe().customers.update(customer, {
      invoice_settings: { default_payment_method: paymentMethod },
    });

    const subscription = await stripe().subscriptions.create(
      {
        customer,
        items: [{ price: plan.priceId, quantity: 1 }],
        default_payment_method: paymentMethod,
        // Runs to the anchor. Payment mode: the first period was paid at
        // checkout. Setup mode: it is paid by the first invoice on the start
        // date.
        ...(trialEnd !== null ? { trial_end: trialEnd } : {}),
        proration_behavior: "none",
        metadata: {
          ...(session.metadata ?? {}),
          checkout_session_id: sessionId,
        },
      },
      { idempotencyKey: `sub:${sessionId}` },
    );

    if (firstInvoice) {
      await ensureFirstInvoice(customer, sessionId, paymentMethod, firstInvoice);
    }
    if (oneTime && trialEnd !== null) {
      await ensureOneTimeItem(customer, sessionId, oneTime, subscription.id);
    }

    return { status: "created", subscriptionId: subscription.id };
  } catch (error) {
    const message = stripeErrorMessage(error);
    console.error("[stripe] ensureSubscription failed:", message);
    return { status: "error", message };
  }
};

/**
 * The subscription behind a subscription-mode session, which Checkout
 * created itself. `payment_status` is "no_payment_required" on a trial and
 * "paid" on the same-day plan, so `status: "complete"` is the check: the
 * evidence the card was taken and the subscription made.
 */
const nativeSubscription = async (
  session: Stripe.Checkout.Session,
): Promise<EnsureResult> => {
  if (session.status !== "complete") return { status: "unpaid" };

  const subscriptionId = idOf(session.subscription);
  if (!subscriptionId) {
    return {
      status: "error",
      message: `subscription session ${session.id} complete but carries no subscription`,
    };
  }

  const subscription = await stripe().subscriptions.retrieve(subscriptionId);
  if (subscription.metadata?.checkout_session_id === session.id) {
    return { status: "existing", subscriptionId };
  }

  // The session id goes on the subscription the way the other shapes write
  // it, so later billing events can be traced back; doubling as the mark.
  await stripe().subscriptions.update(subscriptionId, {
    metadata: { ...subscription.metadata, checkout_session_id: session.id },
  });
  return { status: "created", subscriptionId };
};

export type WebhookVerification =
  | { status: "ok"; event: Stripe.Event }
  | { status: "invalid"; message: string }
  | { status: "unconfigured" };

/**
 * Verifies a webhook payload against STRIPE_WEBHOOK_SECRET.
 *
 * Kept here rather than in the route so every Stripe import stays behind this
 * module, and so the route cannot accidentally skip the check — an unverified
 * body is attacker-controlled, and this one creates subscriptions.
 *
 * `raw` must be the untouched request body; re-serialised JSON will not match
 * the signature.
 */
export const constructWebhookEvent = (
  raw: string,
  signature: string,
): WebhookVerification => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return { status: "unconfigured" };
  if (missingStripeEnv().length > 0) return { status: "unconfigured" };

  try {
    return {
      status: "ok",
      event: stripe().webhooks.constructEvent(raw, signature, secret),
    };
  } catch (error) {
    return {
      status: "invalid",
      message: error instanceof Error ? error.message : "unknown",
    };
  }
};

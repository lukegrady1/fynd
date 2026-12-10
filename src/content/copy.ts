import { auditUrl } from "@/lib/brand";

/**
 * Every string on /start and /call lives here so headlines can be rewritten
 * and A/B tested without touching component code.
 */

export const offer = {
  productName: "Review System",

  /**
   * One number, for cold traffic.
   *
   * `regular` is the rate the page is discounted from and `price` is what
   * checkout charges. There is no software/management split on the site any
   * more — the "we run it free until you hit the goal" angle is an SMS-only
   * pitch, so nothing on the page should reference it.
   */
  price: 97,
  regular: 197,

  /**
   * The /watch deal: the Review System free for this many days, then
   * `price` a month. Nothing on that page strikes `regular` through — the
   * trial replaced the $197-to-$97 promo there (Luke, Nov 3, 2026).
   */
  trialDays: 7,

  /** NFC review card. One-off add-on, not part of the subscription. */
  nfcCard: 19,

  /**
   * The second plan: a rebuilt website plus the Review System. One charge
   * of `price` at checkout covers the build and the first period; from the
   * next billing day it is the ordinary `offer.price` a month. Sold on
   * /website and teased at the bottom of the homepage.
   */
  bundle: {
    productName: "Website + Review System",
    price: 249,
  },

  /**
   * Hosting on its own, for a website customer who drops the Review System
   * (Luke, Nov 17, 2026). Waived while they're on the $97. Not sold at
   * checkout; only quoted on /website. Stripe price: `HOSTING_PRICE_ID` in stripe.ts.
   */
  hosting: {
    price: 47,
  },

  /**
   * The one-time service: a Google Business Profile tidied up once, by a
   * person. No subscription attached — the checkout is plain `payment`
   * mode and never reaches `ensureSubscription`. Sold on /optimize.
   */
  gbp: {
    productName: "Profile Optimization",
    price: 99,
  },

  terms: "No contract. Cancel anytime.",

  /**
   * Fallback deadline for the /call confirmation page. ISO 8601 with an
   * explicit offset.
   */
  cohortDeadlineIso: "2026-09-30T18:00:00-04:00",
  /** Formatting timezone — fixed so server and client render the same string. */
  timeZone: "America/New_York",
} as const;

/**
 * The claim window shown in the offer bar. Ten minutes from the visitor's
 * first arrival, persisted so a reload does not restart it.
 */
export const offerWindow = {
  label: "Limited time offer",
  /** Suffix after the running clock, e.g. "6d 14:22:07 left". */
  suffix: "left",
  resets: "Resets Sunday",
} as const;

/**
 * The hero visual: the automation running end to end. This is the product —
 * a dashboard is not. Times are minutes apart on purpose; the whole point is
 * that it happens while the owner is already on the next job.
 */
export const heroFlow = {
  /**
   * One sentence told left to right: something happens, Fynd handles it, and
   * the business is better off. The right-hand column is deliberately business
   * outcomes rather than product features — "we manage it automatically" is a
   * description of us, "you rank higher" is a reason to care.
   */
  trigger: {
    title: "Appointment done",
    body: "Mark it complete in your booking software. That's your only step.",
  },

  brand: {
    label: "Fynd",
    body: "Asks every client, routes the feedback, drafts the replies.",
  },

  outcomes: [
    {
      n: "01",
      icon: "trending",
      tone: "blue",
      title: "Rank higher on Google",
      body: "Volume and recency are what Google rewards.",
    },
    {
      n: "02",
      icon: "search",
      tone: "green",
      title: "Get found by more customers",
      body: "A stronger profile surfaces in more searches.",
    },
    {
      n: "03",
      icon: "shield",
      tone: "orange",
      title: "Build trust",
      body: "The rating people see is your whole first impression.",
    },
  ],

} as const;

/** Small strip under the hero. Qualifies the visitor without an essay. */
export const trustStrip = {
  lead: "Built for local businesses that get chosen on Google.",
  /** Who, not which industry: kept general on purpose (Nov 16, 2026 pivot). */
  industries: [
    "Solo owners",
    "Small teams",
    "Multiple locations",
    "Service businesses",
    "Local shops",
  ],
} as const;

export const hero = {
  /**
   * Hero copy is per-page on purpose. The headline and the CTA have to rhyme:
   * /start sells the product (button buys it), /call sells the CALL itself
   * (button books it). Promising the product outcome and then asking for a
   * meeting is the mismatch that stalls booking pages.
   */
  /**
   * Split across two lines with the payoff on the second, which renders in
   * Fynd Green — the headline convention in design.md §10. So `accent` is the
   * half that has to carry the promise, not just the tail of a sentence.
   *
   * The biz variant keeps the same shape and drops the business name into the
   * green line, since naming the business is a stronger opening than any
   * pattern.
   */
  start: {
    lead: "Turn appointments",
    accent: "into reviews.",
    leadWithBiz: "Turn appointments at",
    accentWithBiz: (biz: string) => `${biz} into reviews.`,
    sub: "Fynd asks every customer for a review after their appointment, follows up, and helps manage your reputation — all without adding another task to your day.",
    /**
     * Hero only. The price-bearing label lives on `pricing.cta`, which the
     * results, pricing and closing buttons all read — changing this one does
     * not move those, and it shouldn't: the number belongs next to the offer,
     * not at the top of the page before anyone has been told what it buys.
     */
    cta: "Start Now",
    reassure: "No contract. Cancel anytime.",
  },
  /**
   * /call also uses pain reversal, with the objection ("is this a pitch?")
   * answered in the green line rather than left for the reader to worry about.
   */
  call: {
    lead: "Get more Google reviews",
    accent: "without asking for them.",
    leadWithBiz: "More Google reviews for",
    accentWithBiz: (biz: string) => `${biz}.`,
    sub: "Fifteen minutes on the phone. I'll show you where your reputation stands, what it's costing you in rank, and exactly how the system builds the trust back. No slides, no pitch.",
    cta: "Pick a time to talk",
    reassure: "No contract. Cancel anytime.",
  },

  demoLink: "Watch the 2-min demo",
} as const;


/** The proof row under the hero CTA. Data lives in content/clients.ts. */
export const heroProof = {
  label: "Trusted by local businesses",
  ratingLabel: (rating: number) => `Rated ${rating} out of 5`,
} as const;

export const vsl = {
  duration: "2:14",
  caption:
    "Watch the actual system send a review request and a review come back.",
  playLabel: "Play the demo",
} as const;

export const testimonialsSection = {
  heading: "What owners say",
} as const;

/**
 * /watch — the VSL page texted to leads, and since Nov 3, 2026 the Review
 * System's own long sales page: /manage's shape, reviews only (Luke: "add
 * stuff to this page like it is the management page but it's for reviews
 * only"). The video hero, built for busy owners, the free week in three
 * steps, what to judge when (ending on the real Salt Salon before/after),
 * the owners' quotes, the price card in /manage's style, every feature,
 * the FAQ, the closer. The ask is the Review System on a free trial:
 * `offer.trialDays` days free, then `offer.price` a month. It is the only
 * plan on the page — the website plan and the $197-to-$97 promo came off
 * it — so every number here is the trial's.
 *
 * Every claim in the sections below is one the homepage FAQ or feature
 * list already makes (8am–8pm, private
 * routing, replies in your voice, the widget, the past-customer wave).
 * Don't add a capability here the rest of the site doesn't promise, and
 * keep /manage's cost-figure sections (the math, the tools replaced) off:
 * there are no honest review-only cost figures to put in them.
 */
export const watch = {
  /**
   * The one ask on the page, on every button that scrolls to the card:
   * hero, video end-card, closer, sticky pill, and the card's own button.
   * The trial is the offer, so the button names it rather than a price.
   */
  cta: "Start your free trial",

  hero: {
    /** One headline for everyone — no ?biz= variant on this page. */
    lead: "Watch how Fynd turns",
    accent: "customers into reviews.",
    /** Under the big pill, then five stars and the trust line — the same
        ask /manage's hero has. The count is Fynd's own figure. */
    /** No price here or anywhere but the card (Luke, Nov 3, 2026: "I only
        want it to say $97 on the pricing card"). Everything else says
        "free trial". */
    ctaNote: `${offer.trialDays}-day free trial · Cancel anytime`,
    trust: "Trusted by 100+ local businesses",
    trustSr: "Five stars.",
  },

  video: {
    /** The free-trial cut (Nov 3, 2026): the end card is silent with the
        music up and reads "Start your free trial now"; the spoken "$97 a
        month" line is gone. Source: ~/Downloads/fynd_new_vsl, FyndSplitVSL. */
    src: "/fynd-split-vsl-trial-web.mp4",
    poster: "/fynd-split-vsl-poster.jpg",
    /** Runs 47.1s, with voiceover. Update if the file is swapped. */
    duration: "0:47",
    playLabel: "Play the video",
    /** Over the muted autoplay. Pressing it restarts from 0 with audio. */
    unmuteLabel: "Turn sound on",
    /** Shown over the last frame once it finishes. */
    ended: {
      heading: "Ready to run this on your business?",
      replay: "Watch again",
    },
  },

  testimonials: {
    eyebrow: "Owners",
    lead: "What owners say",
    accent: "once it's running.",
  },

  /**
   * "Built for busy owners", for reviews. Rendered by `WatchHowItWorks`:
   * the three blocks as icon cards in a row, then the to-do list as one
   * navy band with the figures down its side. Not /manage's two cards
   * (Luke, Nov 3, 2026: a different format), and not the you/us ledger
   * that came between (Luke, same day: "I don't like the design").
   * `BusyOwners` still reads this shape if wanted back.
   */
  busy: {
    eyebrow: "How the Review System works",
    heading: "Google reviews, built for busy owners",
    sub: "Most review tools hand you a link and a dashboard and leave the asking to you. This is the opposite: when you finish with a customer, we text them, follow up if they go quiet, send the unhappy ones to you privately and reply to every review that lands. You mark them done. That's the whole job.",
    question: "Is it right for a busy local business?",
    questionSub: "If asking for reviews keeps slipping to the end of the day and then off the list, this does the asking. It handles the follow-ups and the replies too, so your profile keeps moving while you're with the next client.",
    blocks: [
      {
        tone: "blue",
        title: "Start with your customer list, not a blank dashboard",
        body: "Send us the recent customers from your booking software or CRM and we start there: the reactivation wave goes out to them first. Once it's finished, we connect to your booking software and every customer you finish with is asked automatically. Marking them complete is your only step from then on.",
      },
      {
        tone: "orange",
        title: "What still needs you?",
        body: "Mark customers done the way you already do, and read the private feedback when it comes in: it's a customer telling you something before anyone else hears it. We never write a review, buy one or choose who gets asked, and nothing here guarantees how many you'll get.",
      },
      {
        tone: "blue",
        title: "Worried about a bad review?",
        body: "The request asks how it went first. Excellent and Good are pointed at Google. Ok and Bad land on a private form that comes straight to you, usually within seconds. Everyone gets asked, which is what Google's rules require. The routing is what protects the rating.",
      },
    ],
    todo: {
      title: "Meanwhile, our to-do list",
      sub: "Recurring work, after every customer",
      items: [
        "Text your past customers first, the reactivation wave",
        "Then connect your booking software so new customers are asked automatically",
        "Use their name and the service they booked",
        "Wait the right amount of time before sending",
        "Follow up twice with anyone who didn't respond, then stop",
        "Send unhappy customers to you privately, not to Google",
        "Reply to every new review in your voice",
        "Flag reviews that break Google's rules so they can be reported",
        "Keep your rating and review count on one page",
        "Show your newest reviews on your website",
      ],
    },
    reach: {
      title: "If we ever need you, we reach out",
      sub: "So nothing stalls quietly in the background",
      items: [
        "Private feedback comes straight to your inbox the moment it's sent",
        "We ask for your customer list on day one; the reactivation wave starts from it",
        "We tell you when a review has been flagged to Google",
        "Text us whenever something's off and a person answers",
      ],
    },
    note: "We do the asking, the chasing and the replying while you keep seeing clients. The reviews come from real customers, so how many you get is up to them.",
    stats: [
      /** Luke, Nov 3, 2026: "sending out within 24 hours once we have the customer list". */
      { value: "24 hrs", label: "from your list to the first texts" },
      /** Two follow-ups, not one (Luke, Nov 3, 2026). The homepage FAQ
          still says one; see the note on `watchFaq`. */
      { value: "2", label: "follow-ups, then it stops" },
      { value: "0", label: "things for you to do" },
    ],
    cta: "Start your free trial",
  },

  /**
   * "Here's what your free trial looks like" — the week, three steps on
   * the rail, the promise line, the button with the call link beside it
   * and the cancel line under it, the way the platform's page lays out
   * its own trial (Luke, Nov 3, 2026, from a screenshot of it).
   */
  trialWeek: {
    heading: "Here's what your free trial looks like.",
    sub: "Seven days, start to finish. No sales call and no setup team.",
    steps: [
      {
        when: "Day 1",
        title: "Send us your customer list",
        body: "Export your recent customers from your booking software or CRM and send it over. That's your setup: no forms to fill in and no software to learn.",
      },
      {
        when: "Within 24 hours",
        title: "The reactivation wave goes out",
        body: "Once we have your list, everyone on it gets a review request from your business name, with two follow-ups for anyone who goes quiet. Anyone unhappy lands with you, not on Google. The first reviews usually show up within 3 hours of the first send.",
      },
      {
        when: "Once the wave is done",
        title: "Your booking software takes over",
        body: "With the reactivation requests finished, we connect to your booking software, and from then on every customer you finish with gets their own request. You mark them complete. That's the whole job.",
      },
    ],
    proof: "Everything you see in the week is real: real customers, real reviews on your real profile, and they stay yours whether you keep going or not.",
    cta: "Start free trial",
    note: `Cancel before the end of day ${offer.trialDays} and you won't be charged.`,
  },

  /**
   * "What you can judge in 7 days, and what takes longer": the two cards,
   * then the real before/after (`profileSwap`, Salt Salon) as the proof
   * of the second card.
   */
  judge: {
    heading: `What you can judge in ${offer.trialDays} days, and what takes longer`,
    sub: "A week is enough to see the system work and the control you keep. Your rating and your rank move with every review after that, so judge those over the months, not the week.",
    /**
     * The demo beside the lists (`WatchJudgeDemo`, built with stageshow):
     * the reviews dashboard and the owner's phone during the free week.
     * ILLUSTRATION: both studios are fictional and every figure is drawn;
     * this caption sits under it and says so.
     */
    demoCaption: "Illustration. The businesses are made up and the figures are drawn, not measured.",
    /**
     * The two lists beside the demo: what the week shows, what the months
     * after show. `icon` picks the glyph in `WatchProof`. No numbers in the
     * rows, so nothing is invented. (Earlier layouts for this copy: plain
     * lists, a time scale with header bands, two notification feeds; Luke
     * asked for the stageshow demo instead, Nov 3, 2026.)
     */
    cards: [
      {
        tone: "blue",
        label: "Your free week",
        span: "Days 1–7",
        title: "What you'll see happen",
        items: [
          { icon: "send", text: "The reactivation wave going out to your past customers, from your business name" },
          { icon: "repeat", text: "The follow-ups going out to anyone who didn't respond" },
          { icon: "inbox", text: "Private feedback landing with you instead of on Google" },
          { icon: "star", text: "The first reviews on your profile, usually within 3 hours of the first send" },
          { icon: "reply", text: "A reply in your voice on every new review" },
          { icon: "plug", text: "Your booking software connected, so every new customer is asked automatically" },
        ],
      },
      {
        tone: "orange",
        label: "The months after",
        span: "Days 30–90",
        title: "What you'll watch move",
        items: [
          { icon: "trend", text: "Your review count climbing with every customer" },
          { icon: "star", text: "Your rating settling where your work deserves" },
          { icon: "users", text: "Where you sit against the other businesses nearby" },
          { icon: "map", text: "Your spot in the map when someone searches for what you do" },
        ],
      },
    ],
    /**
     * The numbers panel under the cards (the real Salt Salon pair sat
     * here first; Luke, Nov 3, 2026: "Remove the salt salon pictures and
     * have like some stat or something instead like how many people
     * leave reviews on average with us"). REAL FIGURES ONLY: the three
     * tiles are Luke's own averages across the businesses Fynd manages
     * (37% of new customers, 34% of past ones in week one, first
     * reviews within 3 hours), and
     * the four facts under them are the BrightLocal survey
     * the FAQ cites, with the same link. There is no measured "owner
     * asking in person" rate anywhere, so the comparison is said in
     * words, not a number. Change the FAQ and this together.
     */
    numbers: {
      eyebrow: "The numbers",
      heading: "How many customers actually leave one?",
      sub: "Asked in person, when you remember, by the owner who's already on to the next client, most never get round to it. Asked by text, the same day, every time, here's what to expect.",
      /**
       * Each tile draws its figure as well as stating it, and the drawing
       * gives it scale (Luke, Nov 3, 2026: the 34% has to feel like "wow,
       * that's so much" and the 24 hours "super quick"). The percentages
       * are a hundred dots with that many lit — 34 lit dots is a crowd —
       * and the caption sets them against the 20-review mark from the
       * survey on the card beside them. The hours are a sliver at the
       * start of the three-month window the same survey says people
       * look at. Nothing is amplified beyond the figures: the two
       * percentages are Luke's own averages, the 3 hours is his too,
       * and the 20 reviews / three months are BrightLocal's.
       */
      tiles: [
        {
          value: "37%",
          label: "of new customers leave a review",
          basis: "Asked by text the same day. Some businesses see more than half.",
          viz: { kind: "grid", lit: 37, legend: "37 of every 100 customers" },
        },
        {
          value: "34%",
          label: "of past customers review you in week one",
          basis: "A 100-name list is 34 new reviews in seven days. That clears the 20 reviews people look for before they'll pick you.",
          viz: { kind: "grid", lit: 34, legend: "34 of every 100 names on your list" },
        },
        {
          value: "3 hrs",
          label: "until the first reviews usually land",
          basis: "People check for reviews from the last three months. Yours start landing the same day the first texts go out.",
          viz: { kind: "span", at: "First review", total: "The 3 months people look back over" },
        },
      ],
      /** Under the tiles: where the two averages come from. */
      tilesNote: "The percentages are our averages across the businesses we manage.",
      /** Why those reviews are worth having: the survey the FAQ cites. */
      whyLabel: "Why it matters",
      /** `icon` picks the glyph in `WatchProof`. */
      facts: [
        { icon: "eye", value: "97%", text: "read reviews before choosing a local business" },
        { icon: "list", value: "47%", text: "won't use a business with fewer than 20 reviews" },
        { icon: "star", value: "31%", text: "will only use one rated 4.5 stars or higher" },
        { icon: "clock", value: "74%", text: "want to see reviews from the last three months" },
      ],
      factsLead: "Of people choosing a local business:",
      source: {
        label: "Source: BrightLocal, Local Consumer Review Survey 2026",
        href: "https://www.brightlocal.com/research/local-consumer-review-survey/",
      },
      note: "The rates are what we tell owners to expect, not a guarantee. The reviews come from your real customers, and how many you get is up to them.",
    },
    /** The section ends on the ask, like every section on the page. */
    cta: "Start your free trial",
    ctaNote: `${offer.trialDays}-day free trial · Cancel anytime`,
  },

  /**
   * The price card — the conversion module on /watch, at #convert, in
   * /manage's card: the price and what a location is on the left, the
   * all-in note, the included line, the checks and the button on the
   * right. No offer clock and no strikethrough: the trial is the deal.
   *
   * The per-location paragraph and the card-on-file line came off the
   * card (Luke, Nov 3, 2026). The checkout behind the button is not
   * built yet (Luke is doing the Stripe pass at the end); the trial FAQ
   * answer still says nothing is charged for 7 days.
   */
  pricing: {
    kicker: "Free trial",
    lead: "Every customer you don't ask",
    accent: "is a review you don't get.",
    sub: `Start today. Send us your customer list, the reactivation wave goes out within 24 hours of us getting it, and once it's done your booking software takes over. Nothing is charged for ${offer.trialDays} days.`,
    /** The big number is $0 — it's a free trial (Luke, Nov 3, 2026) —
        with the monthly on the line under it. The page passes price 0. */
    card: {
      label: "One simple price",
      per: `for ${offer.trialDays} days`,
      perNote: `then $${offer.price} a month`,
      pill: `Free for ${offer.trialDays} days · Cancel anytime`,
      allIn: {
        title: "All-in price. No setup fee, no per-seat pricing.",
        body: `The texts, the follow-ups, the replies and the dashboard are all in the $${offer.price}. Nothing is an add-on.`,
      },
      includedLine: {
        label: "Included:",
        text: "A review request texted to every customer, the follow-ups, private routing for unhappy customers, a reply to every review, and your dashboard.",
      },
      checks: [
        "Sending within 24 hours of your customer list",
        `Nothing charged for ${offer.trialDays} days`,
        "No contracts. Cancel anytime.",
        "Your reviews stay yours if you leave",
        "A person answers when you need help",
      ],
      cta: "Start your free trial",
      ctaNote: `Then $${offer.price} a month · No contract · Cancel anytime`,
    },
  },

  /**
   * "Every feature, in plain English": the Review System's list in
   * /manage's accordion. Every row is a claim the homepage already makes.
   */
  features: {
    eyebrow: (n: number) => `All ${n} features`,
    heading: "Every feature, in plain English",
    sub: "Everything below is in your free trial, and stays in after it. Nothing is an add-on.",
    cta: "Start your free trial",
    groupCount: (n: number) => `${n} feature${n === 1 ? "" : "s"}`,
    included: "Included",
    open: "See what's inside",
    close: "Close",
    groups: [
      {
        icon: "send",
        title: "Review requests",
        items: [
          { name: "Texted to every customer", means: "The moment a customer is marked complete, the request goes out on its own." },
          { name: "From your business, to them by name", means: "Your business name on the message, their name and the service they booked in it." },
          { name: "Smart timing", means: "It waits the right amount of time before sending, rather than firing the second you close the ticket." },
          { name: "Two follow-ups", means: "Anyone who didn't respond gets two friendly reminders. Then it stops." },
          { name: "Past customers asked first", means: "Send us your recent customers and the reactivation wave goes out before anything else. It's the fastest lever you have." },
        ],
      },
      {
        icon: "shield",
        title: "Review protection",
        items: [
          { name: "Private feedback first", means: "The request asks how it went. Ok and Bad land on a private form that comes to you, not on Google." },
          { name: "Everyone asked, nobody filtered", means: "Every customer gets the same request, which is what Google's rules require. The routing is what protects the rating." },
          { name: "Rule-breaking reviews flagged", means: "Anything fake, off-topic, from a competitor, or carrying slurs or personal details gets flagged so it can be reported to Google." },
          { name: "Quiet hours", means: "Nothing sends outside 8am to 8pm in the customer's time zone." },
          { name: "STOP means stop", means: "Anyone who replies STOP is removed immediately." },
        ],
      },
      {
        icon: "reply",
        title: "Review replies",
        items: [
          { name: "Every review answered", means: "Each new review gets a reply posted for you, so nothing sits unanswered." },
          { name: "In your voice", means: "Set the tone once in a training note and every reply follows it." },
          { name: "Calm replies to bad reviews", means: "A measured reply in your voice, so the next reader sees how you handle it." },
          { name: "Google counts them too", means: "A profile that answers its reviews is one Google weights. The replies aren't just manners." },
        ],
      },
      {
        icon: "plug",
        title: "Booking software",
        items: [
          { name: "Vagaro, Mindbody, Square, Acuity and more", means: "Booker, Boulevard, Zenoti, Meevo, Setmore, MyTime and Appointy too, plus most CRMs. If it's on Zapier, we can connect it." },
          { name: "Connected once the reactivation wave is done", means: "From then on the request fires when a customer is marked complete. Marking them done is your only step." },
          { name: "Regulars asked once", means: "Someone who's already reviewed you doesn't get asked again after every visit." },
          { name: "No booking software? Fine", means: "Text us the number and the request still goes out." },
        ],
      },
      {
        icon: "chart",
        title: "Reputation dashboard",
        items: [
          { name: "Your rating and review count", means: "Both numbers, and how they've moved, on one page." },
          { name: "Where the reviews came from", means: "The text, a follow-up, or straight from your profile." },
          { name: "How you compare nearby", means: "Where you sit against the other businesses around you." },
        ],
      },
      {
        icon: "layout",
        title: "Website widget",
        items: [
          { name: "Live Google reviews on your site", means: "An embeddable widget pulls your newest reviews onto the page people land on after they find you." },
        ],
      },
    ],
  },

  /**
   * The closer: the homepage's dark closer (`FinalCta`, the drawn
   * underline under the payoff word), not /manage's under the mark.
   * `accent` is the underlined word; `tail` is punctuation.
   */
  finalCta: {
    heading: { lead: "Stop asking for reviews. Start", accent: "getting them", tail: "." },
    cta: "Start your free trial",
    note: `${offer.trialDays}-day free trial · No contract · Cancel anytime`,
  },

  /**
   * The old two-tab plan picker (`PlanChooser.tsx`). The page no longer
   * renders it; the component still reads this if it is wanted back.
   */
  plans: {
    eyebrow: "Pricing",
    lead: "Pick a plan.",
    accent: "Start today.",
    /** Accessible name for the tab strip. */
    pickerLabel: "Choose a plan",
    /** Name and a line on what it is. No prices on the tabs — the cards
        carry them, with the strikethrough and the clock. */
    review: {
      name: offer.productName,
      blurb: "Reviews on autopilot",
    },
    bundle: {
      name: offer.bundle.productName,
      blurb: "Your site rebuilt, reviews included",
    },
  },

  /**
   * The calendar column that used to sit on this page. `BookDemo.tsx` still
   * reads it; the page no longer renders that section.
   */
  book: {
    eyebrow: "Book a demo",
    lead: "Pick a time",
    accent: "that suits you.",
    /** Over the two faces beside the calendar. */
    meetLabel: "Who you'll be talking to",
  },
} as const;

export const checkout = {
  /**
   * The standalone "Get started" section was removed — pricing is now the
   * single conversion module on /start, so only the checkout mechanics below
   * are still used.
   */
  secure: "Secure checkout by Stripe",
} as const;

/**
 * /demo is the bare calendar now — no heading, preframe, agenda or
 * text-instead note. The page is reached by clicking "Book a Demo" from a page
 * that has already made the argument, so the only string left is the one shown
 * while the embed loads.
 */
export const calendar = {
  loading: "Loading available times…",
} as const;

export const faq = {
  heading: "FAQs",
  /**
   * Order is deliberate: who it's for and what to expect first, then the
   * objections, then the implementation questions people scroll for.
   */
  items: [
    {
      q: "Who is Fynd for?",
      a: "Fynd is built for local business owners who want more 5-star Google reviews without the hassle. Whether you're a solo provider or running multiple locations, if you want more reviews without the hassle, Fynd is for you.",
    },
    {
      q: "Are these reviews real?",
      a: "Yes, every one of them. Fynd never writes a review, buys a review, or asks anyone who isn't your customer. The request goes only to people you've actually served, and they write what they want in their own Google account, or don't. All Fynd does is ask at the right moment. The reviews are real customers saying real things, which is the only kind worth having.",
    },
    {
      q: "Why do 5-star reviews matter?",
      a: "Three reasons, and the numbers back them up. Google ranks local businesses partly on how many reviews they have and how recent they are, so more reviews means showing up higher in the map when someone searches for what you do. Once you're on the list, reviews decide who gets picked: 97% of people read reviews before choosing a local business, 47% won't use one with fewer than 20 reviews, and 31% will only use one rated 4.5 stars or higher. And recency counts: 74% want to see reviews from the last three months, which is why a steady stream beats a wall of old ones.",
      /** Every figure above is from this survey. Update both together. */
      link: {
        label: "Source: BrightLocal, Local Consumer Review Survey 2026",
        href: "https://www.brightlocal.com/research/local-consumer-review-survey/",
      },
    },
    {
      q: "How many reviews should I expect?",
      /** Luke's own averages across the businesses Fynd manages (Nov 3, 2026), the same figures the /watch numbers panel shows. Change both together. */
      a: "Two waves. The first is your past customers: on average across the businesses we manage, 34% of the people already in your booking system or CRM leave a review in the first week after we reach out to them. With 100 past customers on file, that's about 34 reviews in seven days. The second wave is every customer from then on: on average 37% of new customers leave a review once they're asked, and some businesses see more than half.",
    },
    {
      q: "What about repeat customers?",
      a: "Someone who's already reviewed you doesn't get asked again. Your weekly regulars get asked once, not every time they come in.",
    },
    {
      q: "How long until I see reviews?",
      a: "Fast. Within 24 hours of getting your customer list the requests go out, and the first reviews usually land within 3 hours of the first send. From there it builds with every customer: the more customers you see, the faster the rating moves.",
    },
    {
      q: "Do I have to do anything?",
      a: "No. We connect to your booking system or CRM, and from there it's automatic: when a customer is marked complete, the request goes out on its own. Once we have access, it's hands-off. You don't write the message, you don't send it, and you don't chase anyone.",
    },
    {
      q: "What booking software do you connect to?",
      /**
       * Only platforms with a verified route in, checked Sept 2026: a Zapier
       * app with an appointment trigger (Square, Acuity, Boulevard, Zenoti,
       * Meevo, Setmore, MyTime, Appointy) or a CRM Connector integration
       * (Vagaro, Mindbody, Booker, Square, Acuity). Fresha, Booksy,
       * StyleSeat, Goldie, GlossGenius, Jane and Schedulicity have neither;
       * Timely and WellnessLiving are on Zapier with no appointment trigger.
       */
      a: "Vagaro, Mindbody, Booker, Square, Acuity, Boulevard, Zenoti, Meevo, Setmore, MyTime and Appointy, plus most CRMs. Don't see yours? If it's on Zapier, we can connect it.",
      link: {
        label: "Check the Zapier list",
        href: "https://zapier.com/apps",
      },
    },
    {
      q: "What if I get a bad review?",
      a: "That's the part most people worry about, so it's built in. The portal asks how it went — Excellent, Good, Ok or Bad. Excellent and Good get pointed at your Google profile. Ok and Bad never do; that customer lands on a private feedback form that comes straight to your inbox, usually within seconds, so you hear it before anyone else does.",
    },
    {
      q: "Is this against Google's rules?",
      a: "No. Google's policy prohibits incentivizing reviews and review gating — selectively soliciting only customers you expect to be happy. We ask every customer, and we never offer anything in exchange. The private-feedback path is an additional channel, not a filter on who gets asked. The portal does turn what the customer picked into a draft, but they read it, change anything that isn't true for them, and post it from their own account — or don't.",
    },
    {
      q: "Can I pick which clients get asked?",
      a: "No, and that's on purpose. Google's rules prohibit choosing who gets asked, so everyone is asked. What protects your rating is the routing: an unhappy client lands on a private feedback form that comes straight to you, not on Google. Filtering would break the rules. Routing doesn't.",
    },
    {
      q: "Am I locked in?",
      a: "Month to month. Cancel anytime from your dashboard or by texting me. The reviews you've collected are on your Google Business Profile — they're yours and they stay there whether you keep paying or not.",
    },
    {
      q: "What happens if I cancel?",
      a: "The requests stop. Every review you've collected is on your Google profile and stays there. Reviews aren't ours to take back.",
    },
    {
      q: "Can you get a bad review taken down?",
      a: "Only Google can remove a review, and only when it breaks their rules — but the software does the work of that for you. Every new review is watched, and anything that looks fake, off-topic, from a competitor, or carries slurs or personal details gets flagged so it can be reported and chased. Those do come down. A real customer who had a bad day and said so honestly is not coming down, not for anyone. So the software does two more things about it: it posts a calm reply in your voice, so the next reader sees how you handle it, and it keeps the four and five star reviews coming, so one bad one stops being the first thing anybody reads. And because unhappy customers are routed to you privately first, most never post at all.",
    },
    {
      q: "Do you reply to reviews for me?",
      a: "Yes. Every new review gets a reply in your voice, posted for you, so nothing sits unanswered. Replies show the next person reading that you pay attention, and Google counts them too.",
    },
    {
      q: "What if I have more than one location?",
      a: "Each location has its own Google Business Profile, so each one needs its own Review System: its own review requests, its own routing, and its own dashboard. Reviews for one location never count toward another, which is exactly why a customer at your second shop needs to be asked about that shop.",
    },
    {
      q: "How many messages will my customers get?",
      a: "One request, and two follow-ups if they don't respond. Then it stops. Anyone who replies STOP is removed immediately, and nothing sends outside 8am–8pm their time.",
    },
    {
      q: "Can I ask customers from before I signed up?",
      a: "Yes, and that's usually where the first wave comes from. If you can export a list of recent customers, we ask them in the first week. It's the fastest lever you have.",
    },
    {
      q: "Do you do platforms other than Google?",
      a: "Google first, always — it's the one your customers actually check before they call. Facebook and industry-specific sites can be added once your Google reviews are coming in steadily.",
    },
    {
      q: "Do you need access to my Google account?",
      a: "You add me as a manager on your Business Profile, which lets me read reviews and post replies. It doesn't give me access to your email, your ads, or anything else in your Google account, and you can remove me in two clicks.",
    },
    {
      q: "Can I put the reviews on my website?",
      a: "Yes. There's an embeddable widget that pulls your live Google reviews onto your site, so the same proof works on the page people land on after they find you.",
    },
  ],
} as const;

/**
 * The trial is the first thing anyone on /watch will wonder about, so it
 * goes ahead of the homepage's questions. Same caveat as `watch.trial`: the
 * checkout is not built yet, so keep this in step with what it ends up doing.
 */
const trialQuestion = {
  q: "How does the free trial work?",
  a: `You start today by sending us your recent customer list. Within 24 hours of getting it, the reactivation requests go out to them, and once that wave is finished we connect your booking software so every customer you finish with is asked automatically. Nothing is charged for the first ${offer.trialDays} days. If it isn't for you, cancel before then and you pay nothing. Otherwise it carries on month to month, cancel anytime.`,
} as const;

export const watchFaq = {
  eyebrow: "FAQ",
  heading: "Questions about the Review System",
  sub: "Straight answers about the trial, setup and how it works.",
  /**
   * The homepage's questions with the trial one in front. The Vagaro
   * "why a website?" question that used to sit second is gone with the
   * website plan — /watch stopped selling it on Nov 3, 2026.
   */
  items: [trialQuestion, ...faq.items],
} as const;

/**
 * /reviews — the Review System's own public page (Luke, Nov 3, 2026: a
 * new /reviews page in the /manage and /optimize style; the homepage is a
 * hub now). The same sections as /watch, which was already this page for
 * texted leads, minus the video and the trial: a drawn hero, how it works,
 * the first week, what to judge when, owners, the price card in /manage's
 * card at $97/month (the anchored plan, like /start), every feature, the
 * FAQ, the closer. Most blocks are `watch`'s with the trial words and the
 * "Start your free trial" buttons swapped for "Start now".
 */
export const reviews = {
  /** Since Nov 17, 2026 /reviews sells the 7-day free trial (Luke: the
      charge-today link "is done for the time being"); wording is /watch's. */
  cta: watch.cta,

  hero: {
    lead: "Turn customers",
    accent: "into reviews.",
    body: {
      lead: "Every customer you finish with is asked for a Google review by text, followed up if they go quiet, and sent to ",
      strong: "you",
      tail: " instead of Google if they're unhappy. We reply to every review in your voice. You mark them done. That's the whole job.",
    },
    checks: [
      "Every customer texted, automatically",
      "Unhappy customers routed to you, not Google",
      "Plugs into the booking software you already use",
    ],
    ctaNote: watch.hero.ctaNote,
    trust: "Trusted by 100+ local businesses",
    trustSr: "Five stars.",
  },

  busy: watch.busy,

  firstWeek: {
    heading: "Here's what your first week looks like.",
    sub: "Seven days, start to finish. No sales call and no setup team.",
    steps: watch.trialWeek.steps,
    proof: "Everything you see in the week is real: real customers, real reviews on your real profile, and they stay yours whether you keep going or not.",
    cta: watch.cta,
  },

  judge: watch.judge,

  pricing: { ...watch.pricing, card: { ...watch.pricing.card, cta: "Start for free" } },

  features: watch.features,

  faq: {
    heading: "Questions about the Review System",
    items: faq.items,
  },

  finalCta: {
    heading: { lead: "Stop asking for reviews. Start", accent: "getting them", tail: "." },
    cta: watch.cta,
    note: watch.finalCta.note,
  },
} as const;

export const finalCta = {
  /**
   * Split so the payoff word carries Fynd Green, per design.md — inline here
   * rather than via SplitHeading, which breaks across two lines. `tail` is
   * punctuation only, so it renders hard against the accent with no space.
   */
  heading: {
    lead: "Ready to own your",
    accent: "reputation",
    tail: "?",
  },
  ctaStart: `Start for $${offer.price}/month`,
  ctaCall: "Pick a time",
} as const;

export const welcome = {
  heading: "You're in.",
  sub: "One form and I can get started. Here's the order it happens in.",
  steps: [
    {
      when: "Right now",
      body: "Fill out the form below. It's the only thing I need from you.",
    },
    {
      when: "Next",
      body: "I build your portal, your message and the routing rules, and connect it all to your Google Business Profile.",
    },
    {
      when: "Then",
      body: "You give the word and requests start going to your recent customers.",
    },
  ],
  formHeading: "The onboarding form",
  formBody:
    "This is the whole setup. A few minutes now and I can start building.",
} as const;

export const confirmed = {
  heading: "You're booked.",
  sub: "I'll call you at the number you gave me. If anything changes, just reply to my text.",
  addToCalendar: "Add to calendar",
  skipHeading: "Already sold?",
  skipBody: "You can skip the call and start now.",
  skipCta: `Start for $${offer.price}/month`,
} as const;

/**
 * /schedule — the setter's booking page. Internal: the setter keeps it open
 * while on the phone with a lead and books onto Keegan's calendar directly.
 */
export const setter = {
  eyebrow: "Setter booking",
  heading: "Book a demo with Keegan",
  note: "Books onto the Fynd Demo Call calendar, which is separate from the site's own demo calendar, so these bookings are traceable to you.",
  notConfigured: "Calendar not configured — set NEXT_PUBLIC_GHL_SETTER_CALENDAR_ID.",
} as const;

/**
 * The homepage, as a hub (Luke, Nov 3, 2026: "just be a homepage: show
 * off each thing we do, say things about each service, show some proof,
 * show some statistics"). It sells nothing itself: every button leads to
 * the page that does (/reviews, /website, /manage, /optimize) or to the
 * call. The hero's search card, the reviews dashboard, the drawn site and
 * the live storefront are the service pages' own illustrations, so the
 * visitor meets the same picture again when they click through. Every
 * claim here is one those pages already make; the figures are the ones
 * documented on `watch.judge.numbers` and `results`.
 */
export const home = {
  hero: {
    /** Three lines, the payoff in green: at 64px "Get found. Get reviews." broke mid-sentence. */
    lead: "Get found.",
    mid: "Get reviews.",
    accent: "Get booked.",
    body: "Fynd puts your business in front of the people searching for what you do, turns every customer into a Google review, and builds you a website that gets you booked. You answer the phone.",
    checks: [
      "Your Google profile run for you, every day",
      "Google reviews on autopilot",
      "A website built while you set up",
    ],
    /** Scrolls to the three services. */
    cta: "See what we do",
    /** The free audit, beside it, in a new tab (Luke, Nov 17, 2026: the audit, not a call). */
    audit: "Run my free audit",
    trust: "Trusted by 100+ local businesses",
    trustSr: "Five stars.",
  },

  services: {
    eyebrow: "What we do",
    heading: "Three things. Start with the one you need.",
    sub: "Each is its own plan with its own page and its own price. The whole profile run for you, reviews on their own, or a website with the reviews built in.",
    /** `key` picks the illustration in `HomeServices`. Full management leads (Luke, Nov 16, 2026: "the main thing that I want to push now"). */
    items: [
      {
        key: "manage",
        eyebrow: "Full management",
        title: "Your Google profile, run for you every day.",
        body: "We optimize your Google Business Profile, post for you, reply to reviews and fix your listings, so when someone nearby searches for what you do on Google, Google Maps or ChatGPT, they find you. Review requests are included.",
        points: [
          "A full optimization first, then upkeep every month",
          "Google Search, Google Maps, ChatGPT, Gemini and more",
          "Review requests included",
          "Set up in 20 minutes, then it runs itself",
        ],
        price: "$297 a month per profile · No contract",
        cta: "See full management",
        href: "/manage",
        caption: "Illustration. The count is drawn, not live data.",
      },
      {
        key: "reviews",
        eyebrow: "Review System",
        title: "Every finished appointment asks for a Google review.",
        body: "When an appointment ends, we text the customer, follow up twice if they go quiet, send the unhappy ones to you privately and reply to every review in your voice. You mark the appointment done. That's the whole job.",
        points: [
          "Texted after every appointment, from your business name",
          "Two follow-ups, then it stops",
          "Unhappy customers routed to you, not to Google",
          "The first reviews usually land within 3 hours of the first send",
        ],
        price: `Free for ${offer.trialDays} days, then $${offer.price} a month · No contract`,
        cta: "See the Review System",
        href: "/reviews",
        caption: "Illustration. The business is made up and the figures are drawn, not measured.",
      },
      {
        key: "website",
        eyebrow: "Website + Reviews",
        title: "A website built to get you booked.",
        body: "Fast, mobile-first and written for you from one short call, on the domain you already own, with book-now wired to your booking software and your newest Google reviews shown live. The Review System comes with it.",
        points: [
          "Live in about two weeks",
          "Hosting, security and updates handled",
          "Your Google reviews shown live on the site",
          "Edit anything just by asking",
        ],
        price: `$${offer.bundle.price} to start · then $${offer.price} a month`,
        cta: "See the website plan",
        href: "/website",
        caption: "Illustration. The business and its site are made up.",
      },
    ],
    /** The $99, deliberately small: a band under the three, not a fourth (Luke, Nov 3, 2026: "just kind of there if someone needs it"). */
    optimize: {
      eyebrow: "One time",
      title: "Just need your Google profile fixed once?",
      body: `Every section of your Google Business Profile checked and filled in by a person. $${offer.gbp.price}, once. No subscription.`,
      cta: `See the $${offer.gbp.price} optimization`,
      href: "/optimize",
    },
  },

  /**
   * Under the services, /manage's "the math" and "the payoff" calculator,
   * each with a button to /manage. They replaced the Salt Salon results
   * and the reviews numbers panel (Luke, Nov 16, 2026: those stay on
   * /reviews; the homepage drives home full management).
   */
  manageLink: { label: "See full management", href: "/manage" },

  closer: {
    heading: { lead: "Ready to be the one they", accent: "find first", tail: "?" },
    /** The free audit first (Luke, Nov 17, 2026: it was the call). */
    audit: "Run my free audit",
    secondary: { label: "See full management", href: "/manage" },
    note: "The audit is free: no card, no call. Or start full management today, no contract.",
  },
} as const;

export const meta = {
  schedule: {
    title: "Setter booking — Fynd",
    description: "Internal booking calendar for setter-scheduled demos with Keegan.",
  },
  demo: {
    title: "Book a demo — Fynd",
    description:
      "Fifteen minutes to see where your rating stands and what the review system would do for your business.",
  },
  home: {
    title: "Fynd — Google Business Profile management for local businesses",
    description:
      "We optimize and run your Google Business Profile so people nearby find you on Google, Google Maps and ChatGPT. Review requests included. $297 a month, no contract.",
  },
  start: {
    title: "Start — Fynd Review System",
    description:
      "Automated Google review requests for local service businesses. $97/mo, no contract.",
  },
  website: {
    /** The layout appends " | Fynd", so no brand here. */
    title: "Website + Reviews plan",
    description:
      "A rebuilt website plus automated Google review requests. $249 to start, then $97 a month. No contract.",
  },
  watch: {
    title: "Watch — Fynd Review System",
    description:
      `Forty-seven seconds on how Fynd turns customers into Google reviews, then try it free for ${offer.trialDays} days.`,
  },
  optimize: {
    /** The layout appends " | Fynd". */
    title: "Google Business Profile optimization for local businesses",
    description:
      "Everything to update on a local business's Google Business Profile, what finished looks like, and $99 once if you'd rather we did it.",
  },
  manageWelcome: {
    title: "You're in — Fynd",
  },
  reviews: {
    /** The layout appends " | Fynd". */
    title: "Automated Google reviews for local businesses",
    description:
      "Every customer you finish with is asked for a Google review by text, followed up, routed to you if unhappy, and answered in your voice. Free for 7 days, then $97 a month.",
  },
  growth: {
    /** The layout appends " | Fynd". */
    title: "Get found in every town you serve",
    description:
      "Your Google Business Profile run for you, reviews on autopilot, AI search, and your website built free. $297 a month. No contract.",
  },
  manage: {
    /** The layout appends " | Fynd". */
    title: "Google Business Profile management for local businesses",
    description:
      "Your Google Business Profile optimized and run for you: weekly posts and photos, review requests and replies, website, social, video and AI search, with a monthly ranking report. $297 a month, no contract.",
  },
} as const;

/* ==========================================================================
   Expanded sections — proof-led artifacts.

   IMPORTANT: numbers in `proof` and `roi` are ILLUSTRATIVE, not client
   results. Every component that renders them also renders the label in
   `illustrative.badge`. If real numbers arrive, swap them in AND keep the
   labelling honest about which is which.
   ========================================================================== */

export const mechanism = {
  eyebrow: "Solution",
  heading: "With Fynd, managing your reputation",
  headingAccent: "becomes effortless.",
  sub: "Your client checks out. Fynd handles the rest, so you can get on with the next one.",

  /** The message your customer receives, rendered as a real thread. */
  sms: {
    business: "Marlow Hair Studio",
    statusTime: "9:41",
    outbound: {
      body: "Hi Dana — thanks for coming in today. Mind leaving us a quick review? Takes about 10 seconds.",
      time: "9:41 AM",
    },
    prompt: {
      title: "How did we do?",
      subtitle: "Tap a star to review",
      time: "9:41 AM",
    },
  },

  steps: [
    {
      icon: "wrench",
      title: "The appointment ends",
      body: "Mark it complete in your booking software. That's all you have to do.",
    },
    {
      icon: "send",
      title: "Fynd sends the request",
      body: "Within the hour, your client gets a personalized text from your business.",
    },
    {
      icon: "star",
      title: "The customer leaves a review",
      body: "One tap takes them to Google. The review shows up on your profile.",
    },
    {
      icon: "reply",
      title: "Fynd manages it for you",
      body: "Fynd keeps your reviews organized and replies in your voice.",
    },
  ],

  behindScenes: {
    heading: "Behind the scenes",
    items: [
      {
        icon: "clock",
        title: "Smart timing",
        body: "We wait the right amount of time before sending.",
      },
      {
        icon: "user",
        title: "Personalized",
        body: "Every message uses the client's name and the service they booked.",
      },
      {
        icon: "shield",
        title: "Every customer gets asked",
        body: "Same message, after every appointment. Nobody is left off the list.",
      },
      {
        icon: "lock",
        title: "Private feedback",
        body: "If someone has an issue, it comes to you first.",
      },
    ],
  },
} as const;

/**
 * Side-by-side comparison, ranked by REVIEW COUNT rather than map position —
 * the product is review volume, not search rank. Sample figures, consistent
 * with the hero counter's end state.
 */
/**
 * Results: the dashboard and the competitor comparison, together, because
 * they answer the same question — what does this do to my reputation.
 *
 * Figures describe a demo account. No claim is made about what any real
 * customer achieved; there is no client data to draw on yet.
 */
/**
 * Pricing, deliberately small. The features section says what's included, so
 * this only has to state the number and clear the objections.
 */
export const pricing = {
  eyebrow: "Pricing",
  heading: "One price. Everything included.",
  planName: offer.productName,
  strikeLabel: "Regular price",
  nowLabel: "Everything below, one monthly price",
  cta: `Start for $${offer.price}/month`,
  clears: [
    "Live and sending within 72 hours",
    "No contract, cancel anytime",
    "No setup fee, no per-seat pricing",
  ],
  addOn: {
    label: "NFC review card",
    price: `$${offer.nfcCard}`,
    /** Sits next to the price so the add-on can't be read as part of the plan. */
    tag: "Optional",
    note: "One-time purchase. Tap it on a phone and the review page opens.",
  },
  /**
   * Sits under the card, as the out for anyone the price just stopped.
   * `linkLabel` is the only part that links — the sentence has to read
   * naturally with it underlined mid-phrase, so keep it a noun, not "click
   * here" and not the whole line.
   */
  demoLine: {
    lead: "Want to see it first? Book a",
    linkLabel: "demo call",
    tail: ".",
  },
} as const;

/**
 * The before/after Google Business Profile.
 *
 * These are real screenshots of a real profile, not a mockup — which is why
 * this section is worth more than everything else on the page put together,
 * and why the numbers and the elapsed time both have to be true. Replace the
 * files, the figures and `elapsed` together; never one without the others.
 */
export const profileSwap = {
  eyebrow: "Before / after",
  heading: "What sixty days of asking every client looks like.",
  elapsed: "60 days",
  business: "Salt Salon",
  before: {
    label: "Before",
    src: "/old-gbp.webp",
    width: 398,
    height: 426,
    alt: "Salt Salon's Google Business Profile before Fynd: 4.6 stars from 93 reviews.",
  },
  after: {
    label: "After",
    src: "/new-gbp.webp",
    width: 1913,
    height: 2048,
    alt: "Salt Salon's Google Business Profile after Fynd: 4.9 stars from 174 reviews.",
  },
} as const;

/**
 * The secondary ask, shown beside every primary CTA.
 *
 * Booking lives on its own route now rather than as a module further down the
 * page, and these open it in a new tab: someone who wants a call before they
 * buy should be able to book it without losing the page that convinced them.
 *
 * The links carry the current query string across, so the SMS prefill params
 * (?firstName=, ?phone=, ?email=) still reach the calendar.
 */
/** The footer's "Get in touch" link. Goes to the same booking page. */
export const footerCta = {
  label: "Book a call",
} as const;

export const demoCta = {
  label: "Book a Demo",
  href: "/demo",
  /** Appended for screen readers, since the link leaves the page. */
  newTabHint: "opens in a new tab",
} as const;

export const results = {
  eyebrow: "Results",
  heading: "More reviews. Better reputation. More business.",
  sub: "Every appointment that ends becomes a request, every request that lands becomes a review, and the rating people see when they look you up moves up.",
  cta: `Start for $${offer.price}/month`,

  /**
   * The three headline outcomes.
   *
   * REAL NUMBERS ONLY — the same rule as content/clients.ts, and the reason
   * the invented dashboard that used to sit here is gone. A prospect who
   * spots one fabricated figure discounts the real screenshots above it too,
   * so the mockup was costing more credibility than it bought.
   *
   * `basis` renders verbatim under every figure and is not decoration: it is
   * what keeps the claim tied to its evidence. Write "average across 30
   * businesses" only once there are thirty of them; while there is one
   * documented client it names that client. A result with `value: null`
   * renders nothing, and all three null hides the block.
   *
   * Today: reviews and rating are Salt Salon's real before/after — 4.6 from
   * 93 reviews to 4.9 from 174 in sixty days, the same profile in the
   * screenshots above, so 81 more reviews is +87%. Hours is arithmetic, not
   * a measurement, and its basis line shows the whole sum: 2 x 40 x 52 is
   * 4,160 minutes, or 69.3 hours, rounded to 70. Keep the basis and the
   * figure in step — if the factors change, redo the sum rather than nudging
   * the headline number on its own.
   */
  keyResults: {
    heading: "Three things change once it's running.",
    items: [
      {
        icon: "trending",
        tone: "blue",
        value: "+87%",
        label: "more reviews",
        basis: "Salt Salon, first 60 days",
        body: "Every finished appointment gets asked, the same day, without anyone remembering to.",
      },
      {
        icon: "star",
        tone: "green",
        value: "4.6 → 4.9",
        label: "Google rating",
        basis: "Salt Salon, first 60 days",
        body: "You get reviews from everyone you serve, not just the rare unhappy one who bothers to post.",
      },
      {
        icon: "clock",
        tone: "orange",
        value: "70 hours",
        label: "a year back",
        basis: "2 min × 40 clients × 52 weeks",
        body: "The texting, the chasing and the replies all happen without you. Spend the time back on the work you'd rather be doing.",
      },
    ],
  },
} as const;

/**
 * The integrations section — the radial network of booking platforms around
 * the Fynd mark.
 *
 * `logo` points at a file in /public/integrations. If the file is missing the
 * card falls back to the platform name set as a wordmark rather than showing
 * a broken image. Do not substitute a redrawn or generated logo for a real
 * one — a slightly-wrong logo is more noticeable than no logo.
 *
 * `light: true` puts a light chip behind a logo that would otherwise vanish
 * on navy. Nothing needs it now — every mark is either natively light or has
 * had its neutral wordmark knocked out to white, with each brand's coloured
 * icon left untouched. Prefer an official white/reverse asset over a derived
 * one wherever a platform publishes it.
 *
 * Ring positions are computed from the list length in the component, not
 * stored here — hand-tuned coordinates collided as soon as the list grew.
 */
/**
 * Extra services, under the pricing card.
 *
 * Deliberately priced nowhere. The review system has one number and that is
 * the page's whole pricing story; these are scoped per business, and inventing
 * a "from $X" for them would be a number nobody could hold you to. Every card
 * asks for the same thing instead — a call.
 *
 * The third is not a fourth product. It exists because the two named ones make
 * a visitor wonder whether the thing they actually want is on the list, and a
 * dead end there costs an enquiry.
 */
export const addOnServices = {
  eyebrow: "Additional services",
  heading: "Need more than reviews?",
  sub: "Reviews are what we do every day. These are the things owners ask for next.",
  /** Same booking page as every other ask on the site. */
  ctaLabel: "Ask on a demo call",
  href: "/demo",
  items: [
    {
      icon: "globe",
      tone: "blue",
      title: "Custom website",
      body: "A fast, modern site built around getting found and getting booked — not a template with your logo dropped in.",
      /** The one add-on with a plan of its own: goes to /website, same tab. */
      href: "/website",
      ctaLabel: "See the website plan",
    },
    {
      icon: "map",
      tone: "green",
      title: "GBP SEO",
      body: "Your Google Business Profile set up properly: categories, services, photos and posts, so you show up in the map pack and not just the list.",
    },
    {
      icon: "custom",
      tone: "orange",
      title: "Not listed?",
      body: "Ads, email, a booking setup, something we haven't listed here — ask. If it isn't a fit we'll say so on the call.",
    },
  ],
} as const;

export const integrations = {
  heading: {
    lead: "Works with the",
    accent: "booking software",
    tail: "you already use.",
  },
  sub: "Fynd connects to the tools you already rely on, so the request fires the moment an appointment is marked complete.",

  /**
   * Order is popularity, most first — the ring fills from the top of this
   * list and everything past the cut renders in the grid underneath. Reorder
   * freely; nothing else needs to change.
   */
  platforms: [
    { name: "Vagaro", logo: "/integrations/vagaro.webp" },
    { name: "Mindbody", logo: "/integrations/mindbody.webp" },
    { name: "Fresha", logo: "/integrations/fresha.webp" },
    { name: "Booksy", logo: "/integrations/booksy.webp" },
    { name: "Square", logo: "/integrations/square.webp" },
    { name: "Acuity", logo: "/integrations/acuity.webp" },
    { name: "StyleSeat", logo: "/integrations/styleseat.webp" },
    { name: "Setmore", logo: "/integrations/setmore.webp" },
    { name: "Timely", logo: "/integrations/timely.webp" },
    { name: "Booker", logo: "/integrations/booker.webp" },
    { name: "Goldie", logo: "/integrations/goldie.webp" },
    { name: "MyTime", logo: "/integrations/mytime.webp" },
    { name: "Appointy", logo: "/integrations/appointy.webp" },
  ],

  /** Heading for the platforms that did not fit in the ring. */
  moreHeading: "Plus everything else you might be on",

  fallback: {
    lead: "Don't see your booking software?",
    body: "We probably connect with it anyway — and if you don't use one at all, that's fine too.",
    ctaLabel: "Ask on a quick call",
  },
} as const;

/* ==========================================================================
   Structural expansion — problem → stakes → speed → features → plan.

   The section *order* follows what converts on comparable pages in this
   category. All wording here is original, written for Fynd's voice.
   ========================================================================== */

export const trust = {
  /** Only shown when real values exist in content/clients.ts. */
  statsHeading: "Where things stand",
  logosHeading: "Businesses running Fynd",
} as const;

/**
 * The problem, told as one interactive profile instead of four paragraphs.
 *
 * The four ideas are the same ones `problem.items` carried — they were good —
 * but the presentation is inverted: one dominant object the visitor can poke
 * at, four controls under it, and the explanation held back in a drawer until
 * they ask for it. Reading four text blocks is passive; watching the same
 * profile restate the problem four different ways is not.
 *
 * ILLUSTRATION, NOT A CLIENT. Marlow Hair Studio is the same fictional salon
 * as the hero phone, kept deliberately consistent so the page tells one story
 * rather than inventing a new business per section. Every number below is
 * internally consistent and must stay that way: 247 - 31 = 216 missed, and
 * 214 - 31 = 183 behind the competitor. Nothing here is presented as a Fynd
 * result — the real numbers live in `results`, sourced to Salt Salon.
 *
 * The rating is deliberately HIGH (4.8) against a low review count. That is
 * the section's whole thesis: the work is good, the profile just doesn't show
 * it. A mediocre rating would argue the opposite.
 */
export const problemStory = {
  eyebrow: "The problem",
  heading: "You do good work. Your profile doesn't show it.",
  sub: "Great service doesn't automatically become a great reputation.",

  profile: {
    label: "Your Google profile",
    business: "Marlow Hair Studio",
    category: "Hair salon",
    rating: "4.8",
    reviews: 31,
    appointments: 247,
    missed: 216,
  },

  /** Scrolls to the solution section, which is the answer to all four. */
  ctaLabel: "See how Fynd fixes it",
  ctaTargetId: "solution",
  drawerHint: "Read the detail",
  closeLabel: "Close",

  states: [
    {
      n: "01",
      tab: "Nobody asks",
      hook: "216 customers never left a review.",
      linkLabel: "See where they went",
      counts: {
        leftLabel: "appointments completed",
        rightLabel: "Google reviews",
      },
      drawer: {
        title: "Where the review went",
        when: "Tuesday · 2:00 PM",
        steps: [
          { done: true, label: "Appointment completed", note: "Sarah M." },
          { done: true, label: "Customer left happy", note: "Said she'd be back" },
          { done: false, label: "Review request", note: "Never sent" },
          { done: false, label: "Google review", note: "Never posted" },
        ],
        punch: ["Nothing went wrong.", "Nobody asked."],
      },
    },
    {
      n: "02",
      tab: "You get busy",
      hook: "7 happy customers. 0 review requests.",
      linkLabel: "See the day",
      day: {
        label: "Today",
        appointments: [
          { time: "8:00", service: "Haircut" },
          { time: "9:00", service: "Colour" },
          { time: "10:30", service: "Haircut" },
          { time: "12:00", service: "Balayage" },
          { time: "1:30", service: "Haircut" },
          { time: "3:00", service: "Colour" },
          { time: "4:30", service: "Haircut" },
        ],
        sentLabel: "Review requests sent",
        sent: "0",
      },
      drawer: {
        title: "A normal Tuesday",
        when: "8:00 AM — 5:30 PM",
        steps: [
          { done: true, label: "Appointments finished", note: "Seven" },
          { done: true, label: "Customers who left happy", note: "Seven" },
          { done: false, label: "Review requests sent", note: "None" },
          { done: false, label: "Reviews received", note: "None" },
        ],
        punch: [
          "You meant to text them.",
          "Then your next client walked in.",
        ],
      },
    },
    {
      n: "03",
      tab: "They forget",
      hook: "Happy doesn't mean they'll remember.",
      linkLabel: "See what she did next",
      message: {
        fromLabel: "Customer",
        quote: "Absolutely loved it — I'll definitely be back!",
        time: "2:14 PM",
        outcomeLabel: "Google review",
        outcome: "Never posted",
      },
      drawer: {
        title: "The review she meant to leave",
        when: "Tuesday, then Wednesday, then never",
        steps: [
          { done: true, label: "Told you in person", note: "Five stars, unprompted" },
          { done: true, label: "Meant to post one", note: "Genuinely" },
          { done: false, label: "That evening", note: "Forgot" },
          { done: false, label: "By Thursday", note: "Gone from mind" },
        ],
        punch: [
          "The ones who loved it forget.",
          "The rare unhappy one always finds the time.",
        ],
      },
    },
    {
      n: "04",
      tab: "They win",
      hook: "Same rating. 183 fewer reasons to pick you.",
      linkLabel: "See the gap",
      search: {
        query: "Hair salons near me",
        rows: [
          { rank: "1", name: "The Loft Salon", rating: "4.8", reviews: 214 },
          { rank: "2", name: "Marlow Hair Studio", rating: "4.8", reviews: 31, you: true },
        ],
      },
      drawer: {
        title: "Why they get the call",
        when: "Every search, all day",
        steps: [
          { done: true, label: "Same star rating", note: "4.8 each" },
          { done: true, label: "Same quality of work", note: "Arguably better" },
          { done: false, label: "Same number of reviews", note: "183 behind" },
          { done: false, label: "Picked from the search", note: "Rarely" },
        ],
        punch: [
          "The work isn't the problem.",
          "Nobody scrolling can tell yet — they only see the number.",
        ],
      },
    },
  ],
} as const;

export const problem = {
  eyebrow: "The problem",
  heading: "You do good work. Your profile doesn't show it.",
  sub: "Four things are usually true at once, and they compound.",
  items: [
    {
      title: "Nobody's asking",
      body: "The appointment ends, they tell you they love it, and that's where it stops. Almost every review you never got was one you never asked for.",
    },
    {
      title: "You don't have time to chase",
      body: "You meant to text them. Then your next client walked in. Asking works, but only if it happens the same day, every day, without you.",
    },
    {
      title: "The happy ones never post",
      body: "The customers who loved the work are exactly the ones who forget to say so. The rare unhappy one always finds the time.",
    },
    {
      title: "The shop down the road wins",
      body: "They're not better than you. They have 200 reviews and you have 31, and to someone scrolling on a phone that reads as the same thing.",
    },
  ],
} as const;

export const whyReviews = {
  eyebrow: "Why it matters",
  heading: "Reviews are the whole ballgame for local.",
  items: [
    {
      title: "They decide who gets called",
      body: "Given two businesses that both look competent, people call the one with more reviews. It is the cheapest tiebreaker you can own.",
    },
    {
      title: "They're the last thing checked",
      body: "Even a referral looks you up first. Your profile is the interview you don't get to attend.",
    },
    {
      title: "Recent beats old",
      body: "Reviews decay. A steady trickle every week reads as a business that's busy right now — a wall of reviews from 2021 doesn't.",
    },
    {
      title: "Volume makes price matter less",
      body: "When you're clearly the safest choice, you stop being the cheapest quote and start being the obvious one.",
    },
  ],
} as const;

/**
 * The review-reply mockup inside the "Review management" modal.
 *
 * Two panels — approving a drafted reply, and the training note that teaches
 * it your tone — plus the line about why that matters.
 *
 * Rendered as a picture, not a working UI: the buttons below are spans, since
 * a button that does nothing is worse than an image of one.
 */
export const reviewReplies = {
  approve: {
    label: "Approve review reply",
    reviewer: "Grain",
    review:
      "I needed help quickly and the whole team was professional, clear, and finished earlier than expected. I will use them again.",
    replyLabel: "Drafted reply",
    reply:
      "Thanks, Grain. We really appreciate the kind words and we are glad the team could help quickly.",
    note: "Please approve this so it can publish to your profile.",
    cta: "Approve",
  },
  train: {
    eyebrow: "Your voice, every time",
    heading: "Train review replies to sound just like you.",
    label: "Train review replies",
    note: 'Please end all positive reviews by saying something like "We look forward to helping you again!" and send unhappy customers to us privately so we can make things right.',
    example:
      "Training note example: Use our friendly tone, mention the service when it fits, and keep replies short enough to feel personal.",
    cancel: "Cancel",
    save: "Save training note",
  },
} as const;

export const features = {
  eyebrow: "What's included",
  heading: "Everything is included.",
  sub: "Four things, all running from the day you're set up.",

  /** Labels for the dashboard mockup beside the list. The business name is
      not here: it comes from the ?biz= param so the mockup shows the reader
      their own studio, same as the hero. */
  mockup: {
    label: "Overview",
    range: "last 30 days",
  },
  /**
   * Each item is a card that opens a modal. The card shows only the title —
   * the point of the section is that the list is short and scannable, and
   * anyone who wants the detail asks for it.
   *
   * `visual` names which mockup the modal renders; see FeatureModal. `points`
   * are the specifics, and every one of them is a claim made somewhere else on
   * this page already — behindScenes, the integrations list, the FAQ. Do not
   * add a capability here that the rest of the site does not also promise.
   */
  modalCta: "See how it works",

  /**
   * Every modal is the same shape: headline with the payoff in green, a sub,
   * the visual, the specifics, then a footer that offers a call.
   * That shape came from the Fit section, which is now the integrations modal
   * — so that item simply points at the `integrations` copy rather than
   * restating it, which is also why `integrations` is declared above this.
   *
   * `visual` names which mockup to render; see FeatureVisual. Every point is
   * a claim made somewhere else on this page already — behindScenes, the
   * integrations list, the FAQ. Do not add a capability here that the rest of
   * the site does not also promise.
   */
  items: [
    {
      icon: "MessageSquare",
      title: "Automatic review requests",
      visual: "sms",
      heading: {
        lead: "Every finished appointment",
        accent: "asks for a review",
        tail: "— without you.",
      },
      sub: "The message goes out from your business name, with the client's name and the service they booked on it.",
      points: [
        "It waits the right amount of time before sending, rather than firing the second you close the ticket.",
        "Every message uses the client's name and the service they booked.",
        "Same message after every appointment — nobody gets left off the list.",
        "If someone has an issue, it comes to you first instead of going straight to Google.",
      ],
      footer: {
        lead: "Want to read the exact message?",
        body: "I'll show you how it lands on a phone.",
        ctaLabel: "Ask on a quick call",
      },
    },
    {
      icon: "Plug",
      title: "Booking software integration",
      visual: "integrations",
      heading: integrations.heading,
      sub: integrations.sub,
      points: [
        "The request fires the moment an appointment is marked complete — marking it done is your only step.",
        "Appointment and client details stay in sync both ways.",
        "Don't see yours? We probably connect with it anyway.",
        "No booking software at all is fine — text us the number instead.",
      ],
      footer: {
        lead: integrations.fallback.lead,
        body: integrations.fallback.body,
        ctaLabel: integrations.fallback.ctaLabel,
      },
    },
    {
      icon: "Sparkles",
      title: "Review management",
      visual: "reviews",
      heading: {
        lead: "Never stare at a",
        accent: "blank review reply",
        tail: "again.",
      },
      sub: "Every Google review gets a reply written in your tone and posted for you, so nothing sits unanswered while you stay focused on the work.",
      points: [
        "Set preferences once and Fynd keeps every reply consistent.",
        "Your customers see a business that is responsive, grateful and professional.",
        "Google weights a profile that answers its reviews — the replies are not just manners.",
        "Anything that breaks Google's review policy gets a removal request filed.",
        "Set the tone once in a training note and every reply follows it.",
      ],
      footer: {
        lead: "Got a review you want gone?",
        body: "Bring it to the call and I'll tell you straight whether it's removable.",
        ctaLabel: "Ask on a quick call",
      },
    },
    {
      icon: "BarChart3",
      title: "Reputation dashboard",
      visual: "dashboard",
      heading: {
        lead: "Everything that matters,",
        accent: "on one page",
        tail: "—  no report to read.",
      },
      sub: "Your rating, your review growth, and where you sit against the businesses nearby.",
      points: [
        "Your rating and review count, and how both have moved.",
        "Where the reviews came from — the text, the NFC card, or straight from your profile.",
        "How you compare to the other businesses nearby.",
        "One page. No report to read.",
      ],
      footer: {
        lead: "Want a look at the real thing?",
        body: "I'll share my screen on the call.",
        ctaLabel: "Ask on a quick call",
      },
    },
  ],
} as const;

/* ==========================================================================
   /website — the Website + Reviews plan.

   The website side of the list below is a scope statement, and it is what
   a customer will hold Luke to. Edit it here, not in the component.
   ========================================================================== */

export const bundle = {
  name: offer.bundle.productName,
  /** Charged once at checkout: the build plus the first period of reviews. */
  price: offer.bundle.price,
  /** What it becomes from the next billing day — the reviews-only rate. */
  monthly: offer.price,

  hero: {
    lead: "A new website, and",
    accent: "the reviews to back it up.",
    sub: `Your site rebuilt to get you booked, and every customer turned into a Google review. $${offer.bundle.price} to start, then $${offer.price} a month for the Review System. Nothing to piece together.`,
    cta: `Start for $${offer.bundle.price}`,
    reassure: `Then $${offer.price}/month. No contract. Cancel anytime.`,
  },

  includes: {
    eyebrow: "What's included",
    lead: "Two things owners pay",
    accent: "two people for.",
    website: {
      title: "The website",
      blurb: "Rebuilt from the ground up, on the domain you already have.",
      items: [
        "Fast, mobile-first, and designed around getting booked",
        "Copy written for you from one short call",
        "Book-now wired to your booking software",
        "Hosting, security and updates handled",
        "Your Google reviews shown live on the site",
      ],
    },
    reviews: {
      title: "The Review System",
      blurb: `The same system on the $${offer.price} plan, at the same $${offer.price} a month after the first charge.`,
      items: [
        "A review request texted after every appointment, automatically",
        "Follow-up for anyone who didn't respond",
        "Unhappy customers routed to you privately, not to Google",
        "Live and sending within 72 hours",
      ],
    },
  },

  pricing: {
    eyebrow: "Pricing",
    heading: `$${offer.bundle.price} to start. $${offer.price} a month after.`,
    /** Beside the big number. */
    todayLabel: "today",
    /**
     * The monthly line under the big number: "then ~~$197~~ $97/mo". The
     * strikethrough is the same deal the $97 card shows — the Review System
     * is discounted from `offer.regular` on this plan too.
     */
    then: {
      lead: "then",
      regular: `$${offer.regular}`,
      price: `$${offer.price}/mo`,
    },
    nowLabel: "Covers the website build and the review system",
    clears: [
      `Then $${offer.price}/month, the same as the reviews-only plan`,
      "Online booking included",
      "Site live in about two weeks",
      "No contract, cancel anytime",
    ],
    demoLine: {
      lead: "Want to talk it through first? Book a",
      linkLabel: "demo call",
      tail: ".",
    },
  },

  faq: {
    heading: "FAQs",
    items: [
      {
        q: "Do I keep my domain?",
        a: "Yes. The new site goes live on the domain you already own, and it stays yours. If you don't have one yet, we register it in your name, not ours.",
      },
      {
        q: `What does the $${offer.bundle.price} cover?`,
        a: `The website build, once, plus the Review System and hosting until your first monthly charge. That charge is at least a month after you buy, on the next 1st or 15th, and from then it's $${offer.price} a month, the same as the reviews-only plan, with the $${offer.hosting.price} hosting fee waived. The site isn't billed again.`,
      },
      {
        q: `Is the review part the same as the $${offer.price} plan?`,
        a: "Exactly the same system, nothing held back, at the same monthly rate. The website is on top of it, not instead of it.",
      },
      {
        q: "How long until the site is live?",
        a: "About two weeks from the kickoff call, most of which is waiting on photos and a look at the draft. The review requests start sending within 72 hours, so that part is working long before the site goes up.",
      },
      {
        q: "What if I don't want the Review System anymore?",
        a: `That's fine. Cancel the Review System and drop down to hosting only at $${offer.hosting.price} a month. Your site stays up on your domain, and it's still yours.`,
      },
      {
        q: "Can I start with just reviews and add the site later?",
        a: `Yes. Start on the $${offer.price} plan and add the site whenever you want it. Your monthly doesn't change; the $${offer.bundle.price} covers the build.`,
      },
    ],
  },

  finalCta: {
    heading: { lead: "Ready for a site that", accent: "gets you booked", tail: "?" },
    cta: `Start for $${offer.bundle.price}`,
  },

  /**
   * The /website page in /manage's shape (Luke, Nov 3, 2026: "same with the
   * website page"): the hero with the drawn site, the includes, the first
   * two weeks on the rail, the price card, the FAQ, the closer. No offer
   * clock and no strikethrough on it any more.
   */
  page: {
    hero: {
      lead: "A new website, and",
      accent: "the reviews to back it up.",
      body: `Your site rebuilt to get you booked, on the domain you already own, and every customer turned into a Google review. $${offer.bundle.price} once for the website, then $${offer.price} a month for the Review System, with hosting included.`,
      checks: [
        "Built for you from one short call, live in about two weeks",
        "Book-now wired to your booking software",
        "Every finished appointment asks for a Google review",
      ],
      cta: "Start now",
      ctaNote: `$${offer.bundle.price} once · then $${offer.price}/month · No contract`,
      trust: "Trusted by 100+ local businesses",
      trustSr: "Five stars.",
    },
    /** The first two weeks, on `WatchTrialTimeline`'s rail. The timings are the FAQ's. */
    firstWeeks: {
      heading: "Here's what your first two weeks look like.",
      sub: "Kickoff to live. One short call and a few photos from you.",
      steps: [
        {
          when: "Day 1",
          title: "A short kickoff call",
          body: `The $${offer.bundle.price} covers the build and your first period of the Review System. On the call we take down what you do, who you're for and how people book, and ask for a few photos.`,
        },
        {
          when: "Within 72 hours",
          title: "The review requests start sending",
          body: "The Review System is live long before the site is: every finished appointment asks for a Google review by text, with follow-ups for anyone who goes quiet and unhappy customers routed to you. By the time the site goes up it has fresh reviews to show.",
        },
        {
          when: "About two weeks",
          title: "Your site goes live on your domain",
          body: "You see the draft, we make the changes, and it goes live on the domain you already own. Hosting, security and updates are handled from then on, and your newest reviews show on it automatically.",
        },
      ],
      proof: "Your domain stays yours, the site is yours to keep, and the reviews are on your real Google profile.",
      cta: `Start for $${offer.bundle.price}`,
    },
    /**
     * The free audit band on this page, angled at the site (Luke, Nov 17,
     * 2026: "where you're ranking or something like that"). The other
     * pages use `manage.audit` as written. Same tool, same link.
     */
    audit: {
      eyebrow: "Free ranking check",
      lead: "A great site needs people to find it.",
      accent: "See where you rank today.",
      body: "Your Google Business Profile is what gets you found, and your website is what gets you booked. The free audit shows how your profile is doing now: what's working, what's missing and what's keeping you from showing up higher.",
      points: [
        "Sign in with Google and pick your profile",
        "See what's holding back your local ranking",
        "Free. No card, no call.",
      ],
    },
    /** The price card, in `ManagePricing`. */
    pricing: {
      kicker: "Website + Reviews",
      lead: "Every day without a site that books,",
      accent: "a competitor gets the booking.",
      sub: "Start today. The kickoff call is this week, the review requests start within 72 hours, and the site is live in about two weeks.",
      /**
       * The deal (Luke, Nov 17, 2026): $249 once for the site, then $97 a
       * month for the Review System with the $47 hosting fee waived. The
       * $97 starts on the anchored billing day, at least a month out (buy
       * Nov 17, first $97 Jan 1). Drop the reviews and it's hosting only.
       */
      card: {
        label: "The website, one time",
        per: "once",
        perNote: `then $${offer.price} a month for the Review System, hosting included`,
        pill: `$${offer.bundle.price} once · then $${offer.price} a month`,
        allIn: {
          title: "The build is paid once. Hosting is on us.",
          body: `Hosting is normally $${offer.hosting.price} a month. On this plan it's waived: hosting, security, updates and the full Review System are all in the $${offer.price}. Don't want the Review System anymore? That's fine. Drop down to hosting only at $${offer.hosting.price} a month and keep your site.`,
        },
        includedLine: {
          label: "Included:",
          text: "The website build, hosting and updates, and the full Review System.",
        },
        checks: [
          "Your domain, and the site is yours to keep",
          "Book-now wired to your booking software",
          `The same Review System as the $${offer.price} plan`,
          `$${offer.hosting.price}/month hosting fee waived`,
          "No contract. Cancel anytime.",
        ],
        cta: `Start for $${offer.bundle.price}`,
        ctaNote: `Then $${offer.price}/month · No contract · Cancel anytime`,
      },
      /** Under the button, with the real date the page works out for today. */
      firstCharge: (date: string) =>
        `Buy today and your first $${offer.price} isn't until ${date}. At least a month of breathing room while your site gets built.`,
    },
  },

  /** The teaser at the bottom of the homepage. */
  teaser: {
    eyebrow: "New plan",
    lead: "Need a website too?",
    accent: "Get both.",
    body: `The Review System plus your site rebuilt. $${offer.bundle.price} to start, then $${offer.price} a month, and the reviews start sending in the first 72 hours.`,
    cta: "See the website plan",
    href: "/website",
  },
} as const;

/**
 * Link-preview text for the permanent payment links at /offer/<slug>
 * (`src/lib/offers.ts`). Only crawlers ever see it: iMessage, WhatsApp and
 * Slack fetch the link to draw the card under the text, and get this instead
 * of a checkout session. People are redirected straight to Stripe.
 */
export const offerLinks = {
  website: {
    title: "Fynd Website + Hosting",
    description: `A complete website built for you. $${offer.bundle.price} today, then $${offer.hosting.price} a month for hosting, starting at least a month later.`,
  },
  "website-monthly": {
    title: "Fynd Website",
    description: `A complete website built and hosted for you. $${offer.hosting.price} a month, nothing upfront, cancel any time.`,
  },
  optimize: {
    title: "Fynd Profile Optimization",
    description: `Your Google Business Profile optimized by a person, every section filled in. $${offer.gbp.price} once, nothing recurring.`,
  },
  reviews: {
    title: "Fynd Review System — free trial",
    description: `More 5-star Google reviews, on autopilot. Free for ${offer.trialDays} days, then $${offer.price} a month, cancel any time.`,
  },
  manage: {
    title: "Fynd Profile Management",
    description:
      "Your Google Business Profile run for you: posts, photos, reviews, website and AI search, every week. $297 a month, cancel any time.",
  },
  "manage-349": {
    title: "Fynd Profile Management",
    description:
      "Your Google Business Profile run for you: posts, photos, reviews, website and AI search, every week. $349 a month, cancel any time.",
  },
  "website-reviews": {
    title: "Fynd Website + Reviews",
    description: `A website built for you plus the Review System. $${offer.bundle.price} today, then $${offer.price} a month with hosting included, starting at least a month later.`,
  },
  nov1: {
    title: "Fynd Website + Reviews",
    description:
      "Your new website plus the Review System. Nothing today, first payment November 1.",
  },
  nov13: {
    title: "Fynd Review System",
    description:
      "More 5-star Google reviews, on autopilot. Nothing today, first payment November 13.",
  },
  trial: {
    title: "Fynd Review System — free trial",
    description: `More 5-star Google reviews, on autopilot. Free for ${offer.trialDays} days, then $${offer.price} a month, cancel any time.`,
  },
} as const;


/**
 * /optimize — the one-time Google Business Profile optimization.
 *
 * The page's shape is the pitch: here is the problem, here are three fixes
 * in full, here is the rest of the list by NAME ONLY, here is what a finished
 * profile looks like, and if you'd rather not do it yourself it is $99. The
 * three tips are real and complete on purpose — a page that withholds
 * everything reads as a trick — and the eleven after them are deliberately
 * headings with no how-to, which is the point of the $99.
 *
 * Commitments written here by Claude, not agreed policy — edit before
 * sending anyone the link: "five business days", "done by a person", and the
 * "manager access, never your password" answer.
 */
export const optimize = {
  name: offer.gbp.productName,
  price: offer.gbp.price,

  hero: {
    lead: "Verified, but",
    accent: "not optimized.",
    sub: "Verifying put your Google profile on the map. Filling in the rest is what gets you found, and most profiles are still missing half of what Google looks for. Those gaps are why the business down the road shows up first.",
    /** Scrolls to the checklist, not the checkout: the page teaches first (Luke). */
    cta: "Learn how",
    reassure: "One-time, no subscription.",
    /** The quiet link under the button, to the managed section. */
    managedLink: "Rather have it managed every month?",
    /** The tag on the phone: "<n> gaps on the first screen". */
    callout: "gaps on the first screen",
  },

  /**
   * The drawn profile: the mobile Google panel a customer sees after
   * searching the business, in two states. FICTIONAL business — it is drawn,
   * not a screenshot, and every instance carries the "Example" chip so nobody
   * reads it as a client. The rating and the review count are the same in
   * both states on purpose: optimization fixes the profile, not the review
   * count. Reviews are the monthly plan.
   *
   * `sections` are the panel rows, in order. In the typical state a row's
   * `gap` is the legend line beside the hero card (and what the orange
   * marker on the row means); the row itself shows what Google shows when
   * the field is empty. The hero card shows `heroSections` only.
   */
  profile: {
    exampleLabel: "Example",
    typicalLabel: "Typical",
    optimizedLabel: "Optimized",
    business: "Northside Hair Studio",
    rating: "4.6",
    reviews: 23,
    ratingSr: "Rated 4.6 out of 5, 23 ratings",
    /** The line under the name: category, then the hours. */
    category: {
      typical: { value: "Beauty salon", gap: "“Beauty salon”, not “Hair salon”" },
      optimized: { value: "Hair salon" },
    },
    hoursLine: { typical: "Hours may differ", optimized: "Open · Closes 7 PM" },
    photos: {
      typical: { value: "3 photos", gap: "Three photos, all from 2019" },
      optimized: { value: "42 photos", more: "+39" },
    },
    actions: {
      typical: ["Call", "Directions", "Website", "Save"],
      optimized: ["Call", "Directions", "Website", "Book"],
    },
    missingLabel: "Missing",
    setLabel: "Set",
    sections: [
      {
        key: "description",
        label: "From the business",
        typical: { empty: "No description added.", gap: "No description" },
        optimized: {
          text: "Hair salon and barbershop in Beverly, MA since 2014. Cuts, color, balayage, skin fades and beard trims, with online booking and walk-ins when the chair is free. Open late Thursdays.",
        },
      },
      {
        key: "services",
        label: "Services",
        typical: { empty: "No services listed.", gap: "No services listed" },
        optimized: {
          chips: ["Women's haircut", "Balayage", "Skin fade", "Beard trim"],
          more: "+10 more",
        },
      },
      {
        key: "hours",
        label: "Hours",
        typical: {
          empty: "Hours might differ. Not confirmed by the business.",
          gap: "Hours never confirmed",
        },
        optimized: {
          text: "Tue–Sat 9 AM – 7 PM · Thu until 9 PM · Holiday hours set",
        },
      },
      {
        key: "qa",
        label: "Questions & answers",
        typical: {
          empty: "Be the first to ask a question.",
          gap: "No questions answered",
        },
        optimized: { text: "8 questions, answered by the owner" },
      },
      {
        key: "updates",
        label: "Updates",
        typical: { empty: "No updates from the business.", gap: "Never posted" },
        optimized: {
          text: "3 days ago · “Thursday evening openings this week. Book online.”",
        },
      },
      {
        key: "attributes",
        label: "Highlights",
        typical: { empty: "No highlights added.", gap: "No attributes set" },
        optimized: {
          chips: ["Walk-ins welcome", "Online booking", "Women-owned", "Wheelchair accessible"],
        },
      },
    ],
    /** Which rows the hero card shows. */
    heroSections: ["description", "services", "hours"],
  },

  /**
   * How Google decides who shows up, as a mental model for the list that
   * follows: relevance, distance, prominence (Google's own three, as stated
   * in its help docs). Distance can't be changed; the other two are mostly
   * the profile. Each card names which checklist items feed it.
   */
  ranking: {
    lead: "Google ranks on three things.",
    accent: "Your profile is two of them.",
    sub: "Before the list, the reason for it. When someone searches for what you do “near me”, Google weighs every profile in the area on the same three things.",
    factors: [
      {
        key: "relevance",
        name: "Relevance",
        what: "How closely the profile matches what was typed.",
        onProfile: "Categories, services, description, attributes.",
        yours: true,
      },
      {
        key: "distance",
        name: "Distance",
        what: "How far you are from the person searching.",
        onProfile: "Nothing to do here. It is what it is.",
        yours: false,
      },
      {
        key: "prominence",
        name: "Prominence",
        what: "How well known and well kept the business looks.",
        onProfile: "Photos, posts, confirmed hours, details that match everywhere.",
        yours: true,
      },
    ],
    yoursLabel: "On the profile",
    notYoursLabel: "Out of your hands",
  },

  /**
   * The list: everything on the profile to update, with why Google cares,
   * and deliberately not what to write in any of it. The list is the free
   * value; the writing is the $99. Grouped in four so fourteen items read
   * as four jobs; numbering runs straight through.
   */
  checklist: {
    lead: "Here's everything on the list.",
    accent: "Start at the top.",
    sub: "These are the parts of your profile Google looks at. Go through them one by one and fill in anything that's missing.",
    groups: [
      {
        title: "Who you are",
        blurb: "What Google reads first to work out what kind of business this is.",
        items: [
          {
            title: "Primary category",
            why: "The first thing Google ranks you on. One broad word here and you're competing with every loosely related business in town.",
          },
          {
            title: "Secondary categories",
            why: "Everything else you do that people search for on its own. Each one is a category.",
          },
          {
            title: "Business description",
            why: "750 characters Google reads for your town and what you specialise in. On most profiles it's blank.",
          },
          {
            title: "Logo and cover photo",
            why: "What shows beside your name on Maps and in the search results. The default is a grey circle.",
          },
        ],
      },
      {
        title: "What you offer",
        blurb: "The searches you can show up for that your category alone won't cover.",
        items: [
          {
            title: "Services, with a line under each",
            why: "The closest thing the profile has to keywords. Named the way people search, described in two lines.",
          },
          {
            title: "Products",
            why: "The retail lines you carry, each one a search you can show up for.",
          },
          {
            title: "Attributes",
            why: "Walk-ins, parking, accessibility, women-owned. People filter by these without knowing they're filtering.",
          },
        ],
      },
      {
        title: "Signs you're open",
        blurb: "What tells Google, and the person searching, that this is a live business.",
        items: [
          {
            title: "Hours, including holidays",
            why: "“Hours might differ” is what customers see until you confirm them. Set the holidays now, not the week of.",
          },
          {
            title: "Photos",
            why: "Google dates them. Three from 2019 reads as a place that might have closed. Chairs, work, team, recent.",
          },
          {
            title: "Updates",
            why: "A post a week is what keeps the profile current in Google's eyes. Most have never posted.",
          },
          {
            title: "Questions and answers",
            why: "Anyone can ask one and anyone can answer it. The ones you get on the phone belong here, answered by you.",
          },
        ],
      },
      {
        title: "Links and details",
        blurb: "The buttons on the profile, and the facts Google checks against everywhere else.",
        items: [
          {
            title: "Booking link",
            why: "Puts a Book button on the profile itself. For anyone who takes bookings, that button is the whole point.",
          },
          {
            title: "Website link",
            why: "The Website button on the profile. It should go to the page you want people to land on, and be the same address Google has everywhere else.",
          },
          {
            title: "Name, address and phone, matched everywhere",
            why: "Google checks the profile against every other listing of you. One old phone number on Yelp costs trust on Google.",
          },
        ],
      },
    ],
    /** The hand-off line under the list, into the $99. */
    outro: "That's everything, and you can do all of it yourself. If you don't have the time, don't know where to start, or it's all a bit confusing, we can do it for you.",
  },

  /**
   * Typical beside optimized. From md the two drawn cards sit side by
   * side; on a phone they'd stack a full screen apart, so phones get
   * `rows` instead: the same comparison as a two-column table, one line
   * per part of the profile, so both states are on screen together
   * (Luke, Nov 3, 2026: anything compared must be side by side on mobile).
   */
  compare: {
    lead: "Same business. Next day.",
    accent: "Different profile.",
    sub: "Both are the same business. The one on the right just has every section filled in.",
    rows: [
      { label: "Photos", typical: "3, all from 2019", optimized: "42, recent" },
      { label: "Category", typical: "Beauty salon", optimized: "Hair salon" },
      { label: "Hours", typical: "“Hours may differ”", optimized: "Set, holidays too" },
      { label: "Book button", typical: "None", optimized: "On the profile" },
      { label: "Description", typical: "None", optimized: "Written, town and all" },
      { label: "Services", typical: "None listed", optimized: "14, each described" },
      { label: "Q&A", typical: "None", optimized: "8, answered by the owner" },
      { label: "Updates", typical: "Never posted", optimized: "Posted this week" },
      { label: "Highlights", typical: "None", optimized: "Walk-ins, booking, accessible" },
    ],
    /** Under the phone table: the drawn cards are an example business. */
    rowsNote: "Example business. Same rating and reviews in both: optimization fills the profile in, it doesn't change the review count.",
  },

  /** The $99 card, at #convert, and the three steps under it. */
  pricing: {
    heading: "Want us to do it?",
    sub: "You can do the list yourself. Or, if you don't have the time or aren't sure how, pay once and have it professionally done.",
    onceLabel: "one time",
    nowLabel: "We fill in everything on the list for you, once",
    includedLabel: "What's included",
    clears: [
      "All fourteen items on the list, including the writing",
      "A short list of what we're changing before we start",
      "Finished within five business days of getting access",
      "A note when it's done. No report; the finished profile is the result",
      "You keep ownership; we work as a manager you can remove",
    ],
    /** Under the button: what this is and isn't, then the hand-off. */
    oneTimeNote:
      "This is a one-time update, not an ongoing service. We fill the profile in, hand it back, and that's it.",
    managedLead: "Want it kept up to date every month? See full management",
    cta: `Get started for $${offer.gbp.price}`,
    needLine: "No subscription. Nothing to cancel.",
    /** How it goes after the button: three steps, in order. */
    stepsLabel: "How it works",
    steps: [
      {
        title: "Pay once",
        body: "$99 at checkout, and you're on the list. We reach out within a day.",
      },
      {
        title: "Add us as a manager",
        body: "Two minutes in your Google account. We send the steps; we never need your password.",
      },
      {
        title: "Done in five business days",
        body: "Every item filled in and written. We let you know it's done, and the profile itself is what you get: there's no report with the one-time update.",
      },
    ],
  },

  /**
   * Why ongoing beats once, taught before it is asked for: what goes
   * stale after a one-time fill (three cards), then the one-off beside
   * the monthly service as a table. The right-hand column is what the
   * white-labelled platform does and nothing more — no Q&A or hours
   * upkeep (see the note on `manage`). Sits after the $99 card, before
   * the managed ask.
   */
  ongoing: {
    lead: "Keep it optimized",
    accent: "every month.",
    sub: "Relevance is mostly set once. Prominence is earned every week, and Google notices when it stops.",
    decays: [
      {
        key: "photos",
        title: "Photos age",
        body: "Google dates every photo. The ones that make the profile look alive today are the ones that make it look abandoned in a year.",
      },
      {
        key: "posts",
        title: "Posts go quiet",
        body: "A profile with a post from this week reads as open. One whose last post was months ago reads as a place that stopped trying.",
      },
      {
        key: "competitors",
        title: "The business down the road keeps going",
        body: "Rankings are relative. A competitor posting every week and collecting reviews moves ahead of a profile that was perfect once.",
      },
    ],
    /** Once beside every month. Column one is the $99; column two is full management. */
    table: {
      rowLabel: "Every month",
      onceLabel: `$${offer.gbp.price} once`,
      monthlyLabel: "$297 a month",
      /** `once` null means the one-off doesn't do it; the cell draws a dash. */
      rows: [
        { label: "Profile optimization", once: "Every item", monthly: "First, then kept optimized" },
        { label: "Google posts", once: null, monthly: "Written and published every week" },
        { label: "Photos", once: "The ones you send", monthly: "New ones added, geotagged" },
        { label: "Reviews", once: null, monthly: "Requested by text, every one answered" },
        { label: "Social and video", once: null, monthly: "Facebook, Instagram, LinkedIn, YouTube, TikTok" },
        { label: "Website", once: null, monthly: "Yours tuned up, or built for you for $249 once" },
        { label: "AI search", once: null, monthly: "Kept easy for ChatGPT and Gemini to recommend" },
        { label: "Report", once: null, monthly: "Monthly: rankings across your area, plus AI" },
      ],
    },
    /** The line over the button, then the button to /manage. */
    ctaLead: "Want it kept up every month? That's our Google Business Profile management.",
    cta: "Learn more",
    href: "/manage",
  },

  /**
   * Questions about the one-off. Nothing here about the monthly service
   * (that FAQ is `manage.faq`) and nothing about reviews (Luke, Nov 2, 2026:
   * the Review System covers those). The last answer is the only mention
   * of full management, as the honest answer to "then what?".
   */
  faq: {
    heading: "FAQs",
    items: [
      {
        q: "What do you need from me?",
        a: "Nothing, we just need you to manage your access on your Google Business Profile.",
      },
      {
        q: "How long does it take?",
        a: "Within five business days of getting access. Most of that is the writing and waiting on Google to approve changes to things like categories and the description.",
      },
      {
        q: "Do I have to write anything?",
        a: "No. The writing is the job. You tell us about the business in plain words and we write the description, the services and the answers. You can change any of it afterwards; it's your profile.",
      },
      {
        q: "What about photos?",
        a: "We use yours. Send what you have and we'll tell you which shots would help most, so you can take them on your phone in an afternoon. We don't put stock photos on your profile.",
      },
      {
        q: "Can't I just do this myself?",
        a: "Yes, you can. Or you can pay if you don't have time, don't know how, or are confused by it. You can pay us to have it professionally done.",
      },
      {
        q: "Some of my profile is already filled in.",
        a: "Then we go through what's there as well as what's missing. A category that's too broad or a description with no town in it count as gaps too, and we fix those as well.",
      },
      {
        q: "Do I keep control of the profile?",
        a: "Yes. It stays on your Google account. We work as a manager you can remove in two clicks, and we tell you when we're done so you can.",
      },
      {
        q: "Is this safe with Google?",
        a: "Yes. Everything on the list is a field Google itself provides and asks you to fill in. No tricks, nothing against Google's guidelines, nothing that puts the profile at risk.",
      },
      {
        q: "I have more than one location.",
        a: "Each location has its own profile, and each profile is $99. Tell us which ones when we get in touch.",
      },
      {
        q: "Is anything recurring?",
        a: "No. One payment, nothing to cancel. If later you want the profile kept up to date, with new photos and posts every week, that's full management, and it's a separate decision.",
        link: { label: "See full management", href: "/manage" },
      },
    ],
  },

  finalCta: {
    heading: { lead: "Fix the profile you", accent: "already have", tail: "." },
    cta: "Fix my profile",
  },

  stickyCta: `Fix my profile for $${offer.gbp.price}`,

} as const;

/**
 * /manage — full Google Business Profile management, $297/month, reviews
 * included. The page is Merchynt's Paige page (merchynt.com/paige, read
 * 2026-11-02) rebuilt section for section in Fynd's branding, because the
 * service IS Paige, white-labelled. Same section order, same arguments,
 * same illustrations redrawn: the "new customer" call, the to-do list,
 * the channel orbit, the three-step timeline, the sample report, the
 * cost bars, the tools table, the website mock, the pricing card, the
 * full feature table, the numbered FAQ, the closer.
 *
 * Left out on purpose: Paige's customer results and heatmaps, its
 * testimonials, its vendor stats (13,000+ businesses, 70% keep it, 80%
 * autopilot, 4.9/5, press logos), the agency / white-label section, the
 * Citations add-on, and the Users / Integrations / Support feature
 * groups. None of that is Fynd's to claim, and the last is
 * platform-revealing. The free trial is a paid month here: $297 today.
 * Review requests are by text only (Luke), so the QR code and the
 * email / WhatsApp channels are off the feature list too.
 *
 * Things Paige's page does NOT claim are kept off this one: Q&A,
 * hours/holiday upkeep (the owner's), any ranking guarantee.
 */
export const manage = {
  price: 297,

  /**
   * Paige's hero, as Luke saw it: a badge, "Get found by customers in
   * your area on" with the channel rotating on the third line, then the
   * paragraph, three checks and the button on the left and a drawn
   * search result on the right — the business first, two competitors
   * under it, a call coming in. ILLUSTRATION, no caption (Luke). Navy,
   * like the rest of Fynd's heroes.
   */
  hero: {
    /** No eyebrow tag over the headline (Luke, Nov 3, 2026). */
    headline: { lead: "Get found by customers", mid: "in your area on" },
    /**
     * The third line cycles through these, each drawn as its logo and its
     * name in the brand's own styling (Google's letter colours, the Gemini
     * gradient, Claude's serif), as the platform's page does. The first is
     * what renders without JavaScript. `brand` picks the logo and styling in
     * `ChannelLogos.tsx`.
     */
    channels: [
      { brand: "chatgpt", name: "ChatGPT" },
      { brand: "maps", name: "Google Maps" },
      { brand: "gemini", name: "Gemini" },
      { brand: "google", name: "Google Search" },
      { brand: "claude", name: "Claude" },
      { brand: "aimode", name: "Google AI Mode" },
      { brand: "perplexity", name: "perplexity" },
    ],
    wordsSr: "Google Search, Google Maps, ChatGPT, Gemini, Claude and Perplexity. Everywhere people search.",
    body: {
      lead: "When someone nearby searches for what you do, we make sure they find ",
      strong: "you",
      tail: ", not your competitor. We update your Google profile, post for you, reply to reviews and fix your listings every day. You just answer the phone.",
    },
    checks: [
      "No marketing or tech skills needed",
      "Set up in 20 minutes, then it runs itself",
      "Google, Google Maps, ChatGPT and more",
    ],
    cta: "Start now",
    ctaNote: "$297/mo per profile · Cancel anytime",
    /** Five stars and this, under the note. The platform's hero has the
        same row with its own count; this number is Fynd's (Luke, Nov 3,
        2026), so change it here when it changes. */
    trust: "Trusted by 100+ local businesses",
    trustSr: "Five stars.",
    /** Under the trust line: the free audit, for the owner not ready to buy. */
    auditLink: "Not sure where your profile stands? Get a free audit",
    mock: {
      query: "hair salon near me",
      results: [
        { rank: "1", name: "Your business", stars: 5, meta: "4.9 · Open now · 0.8 mi", action: "Call", you: true },
        { rank: "2", name: "Competitor A", stars: 4, meta: "4.2 · 2.4 mi", you: false },
        { rank: "3", name: "Competitor B", stars: 4, meta: "4.0 · 3.1 mi", you: false },
      ],
      calling: "New customer calling…",
    },
  },

  /** "A local SEO tool built for busy owners": the two cards and three stats. */
  busy: {
    eyebrow: "How full management works",
    heading: "Local marketing, built for busy owners",
    sub: "Most SEO tools give you reports and a to-do list. This is the opposite: we improve your Google Business Profile, write the posts, reply to the reviews and track where you rank across your area. You approve what goes live, or let it run.",
    question: "Is it right for a busy local business?",
    questionSub: "If Google posts and review replies keep slipping down your to-do list, this handles that recurring work. It also covers profile optimization and ranking reports, so you see more than a list of recommendations.",
    blocks: [
      {
        tone: "blue",
        title: "Start with your business, not a blank dashboard",
        body: "Connect the Google account that manages your Business Profile. Tell us what you do, where you work and which customers you want to reach. Choose autopilot, or approve content first.",
      },
      {
        tone: "orange",
        title: "What still needs you?",
        body: "You know when your services, hours or offers change. Keep those facts accurate, send real photos of your work and check that what goes out represents your business. We don't replace your judgment, and nothing here guarantees rankings, calls or AI recommendations.",
      },
      {
        tone: "blue",
        title: "Already have a website?",
        body: "You can keep it, but we'll tell you straight: it holds the rest back. We can scan it and list what to fix, not fix it, and a slow or desktop-only site drags on everything else we do. Most of this page works best on the site we build you.",
      },
    ],
    todo: {
      title: "Meanwhile, our to-do list",
      sub: "Recurring work, according to your automation and approval settings",
      items: [
        "Optimize your Google Business Profile",
        "Write and publish Google posts",
        "Add your photos, geotagged",
        "Reply to every new review",
        "Ask happy customers for reviews, by text",
        "Share posts to Facebook, Instagram & LinkedIn",
        "Publish videos to YouTube & TikTok",
        "Build your website, or tune up yours",
        "Make you easy for AI to recommend",
        "Track your rankings on Google & AI",
        "Adjust strategy to beat competitors",
        "Send you a simple monthly report",
      ],
    },
    reach: {
      title: "If we ever need you, we reach out",
      sub: "So nothing stalls quietly in the background",
      items: [
        "We ask for fresh photos when we need them",
        "We tell you when it's time for more reviews",
        "We flag profile changes that need your OK",
        "We show you what to update as best practices change",
      ],
    },
    note: "We handle the recurring work while you keep business facts and photos current. Rankings, calls and AI recommendations are not guaranteed.",
    stats: [
      { value: "~20 min", label: "to set up, once" },
      { value: "0", label: "SEO knowledge needed" },
      { value: "1", label: "business day until work starts" },
    ],
    cta: "Start now",
  },

  /**
   * "Your business. Everywhere." — the navy panel, drawn as the platform
   * draws it: the business card in the middle (storefront, a booking, a
   * rising customer count, the Fynd team pill) and eleven channels on a
   * ring around it, each as its real mark. ILLUSTRATION: the count and
   * the booking are made up, and the panel says "Illustrative activity".
   */
  everywhere: {
    eyebrow: "One setup gets your business everywhere",
    heading: "Watch your marketing go out everywhere people search",
    panel: {
      lead: "Your business.",
      accent: "Everywhere.",
      sub: "Your business. Our marketing team. Let's grow your business.",
    },
    sr: "Your business and Fynd sit at the centre of a ring of eleven channels: Google Search, Google Maps, YouTube, ChatGPT, Claude, Gemini, Facebook, Instagram, TikTok, LinkedIn and your website. Content goes out to them and customers come back through them. The customer count and the booking shown are illustrative, not live data.",
    centre: {
      kicker: "The place they choose",
      title: "Your business",
      sub: "More customers. More revenue.",
      receipt: "Booked!",
      count: "12",
      countLabel: "new customers",
      countSub: "and counting",
      team: "Fynd",
      teamRole: "Your marketing team",
    },
    /** Clockwise from the top, as on the platform's panel. `brand` picks the mark in `ChannelLogos.tsx`. */
    channels: [
      { brand: "google", label: "Google Search" },
      { brand: "maps", label: "Google Maps" },
      { brand: "youtube", label: "YouTube" },
      { brand: "chatgpt", label: "ChatGPT" },
      { brand: "claude", label: "Claude" },
      { brand: "gemini", label: "Gemini" },
      { brand: "facebook", label: "Facebook" },
      { brand: "instagram", label: "Instagram" },
      { brand: "tiktok", label: "TikTok" },
      { brand: "linkedin", label: "LinkedIn" },
      { brand: "website", label: "Your website" },
    ],
    illustrative: "Illustrative activity",
    cta: "Start now",
    ctaNote: "$297 a month per profile · No contract · Cancel anytime",
  },

  /** "Here's what your free trial looks like" — the first month, three steps. */
  firstMonth: {
    heading: "Here's what your first month looks like.",
    sub: "Start to finish. No sales call and no setup team.",
    steps: [
      {
        when: "Minutes 1–20",
        title: "One-time setup",
        body: "Sign in with Google and tell us about your business. Your Maps heatmap and AI visibility check are ready right away.",
      },
      {
        when: "Within 1 business day",
        title: "Optimization first",
        body: "Once your profile is connected, we do the full one-time optimization first: every section checked and filled in, so everything after it is built on a correct profile. Then the first posts and review replies are prepared.",
      },
      {
        when: "Days 1–30",
        title: "Watch it happen",
        body: "Work goes out on autopilot or after you approve it. Photos and videos depend on the images you send. On day 30, your first report.",
      },
    ],
    proof: "Your baseline is taken the day you connect, so every report is measured against it.",
    cta: "Start now",
    note: "Billed monthly, per profile. No contract. Cancel anytime.",
  },

  /** "What you can judge in 3 days, and what takes longer", plus the sample report. */
  judge: {
    heading: "What you can judge in week one, and what takes longer",
    sub: "The first week shows you the work and the control you keep. Rankings, calls and AI recommendations need weeks of observation, so don't judge those in seven days.",
    cards: [
      {
        tone: "blue",
        label: "In your first week",
        title: "Check the work and the control",
        items: [
          "Your baseline Google Maps heatmap and AI visibility check",
          "Suggested profile fixes you can approve one by one or all at once",
          "Draft posts and review replies, published on autopilot or after your OK",
          "The calendar of planned and finished work",
          "Whether the content sounds like your business",
        ],
      },
      {
        tone: "orange",
        label: "Over the next 30–90 days",
        title: "Watch the results",
        items: [
          "Changes in your Google Maps rankings across your service area",
          "Calls, direction requests and website clicks from your profile",
          "Whether AI assistants start recommending you",
          "Your monthly report, compared with your starting baseline",
        ],
      },
    ],
    /**
     * A sample monthly report for the fictional salon: the counts, the
     * work done and the AI line are made up and the caption says so. The
     * two maps are the exception (Luke, Nov 3, 2026: "take one of the
     * heatmaps from paige site"): they are a REAL salon's before/after
     * from the platform's own results page, saved in public/images and
     * labelled as real and as the platform's, not Fynd's.
     */
    report: {
      business: "Northside Hair Studio",
      tagline: "Cut · Colour · Extensions",
      badge: "Sample report",
      title: "Monthly report · Month 3",
      sub: "Here's how your business performed online this month.",
      sr: "Sample monthly report for the fictional Northside Hair Studio. Three counts with made-up rises since day one: calls, direction requests and website clicks. Then two real Google Maps rank heatmaps from a business on the platform full management runs on: before, mostly ranked twentieth or worse across its area, and after one month, mostly in the top three. Then the work completed that month and an AI search visibility line.",
      stats: [
        { icon: "phone", label: "Calls", value: "118", delta: "+74% vs. day 1" },
        { icon: "map", label: "Direction requests", value: "86", delta: "+91% vs. day 1" },
        { icon: "pointer", label: "Website clicks", value: "312", delta: "+128% vs. day 1" },
      ],
      /** The real pair. `src` under public/; the alt is what the image shows. */
      heatmap: {
        label: "Google Maps rank across the area",
        before: { day: "Before", src: "/images/heatmap-salon-before.webp", alt: "Google Maps rank heatmap for a salon before: a grid of points across its area, most ranked 20 or worse, a few on page one near the centre." },
        after: { day: "After 1 month", src: "/images/heatmap-salon-after.webp", alt: "The same grid one month later: most points ranked 1 to 3, the rest on page one." },
      },
      work: {
        title: "Work completed this month",
        items: [
          { icon: "post", value: "14", label: "Google posts published" },
          { icon: "reply", value: "37", label: "review replies" },
          { icon: "image", value: "26", label: "photos added" },
          { icon: "video", value: "8", label: "videos published" },
        ],
      },
      ai: {
        label: "AI search visibility",
        lead: "ChatGPT mentioned you in",
        strong: "5 of 10",
        tail: "checks",
        link: "View details",
      },
      caption: "Sample report for a made-up business: the counts and work done are illustrative. The two maps are real, from a business on the platform full management runs on, before and one month in.",
    },
  },

  /**
   * "The math": a marketer plus the tools against $297. The figures are
   * Paige's own typical-cost estimates, labelled as estimates in `note`;
   * nothing here is a Fynd client's bill. "85% less" is $297 against
   * $1,932.
   */
  /**
   * The payoff calculator, under "the math" (Luke, Nov 16, 2026: show the
   * ROI of management, more customers organically with zero ad spend).
   * Arithmetic on the visitor's own numbers and nothing else: no assumed
   * conversion rate, no ranking claim. The platform guarantees nothing,
   * so the note says we don't either. Defaults are a starting point the
   * visitor moves, not a result.
   */
  roi: {
    /** The monthly price the return is measured against. */
    price: 297,
    eyebrow: "The payoff",
    lead: "More customers.",
    accent: "Zero ad spend.",
    sub: "Full management works on the searches people already make for what you do. Nobody pays per click, and nothing stops when a budget runs out. Put in your own numbers and see what a few more customers a month are worth.",
    value: {
      label: "What a new customer is worth to you",
      help: "Your average sale, times how often a customer comes back in a year.",
      min: 50,
      max: 5000,
      step: 50,
      initial: 500,
    },
    customers: {
      label: "Extra customers a month from Google",
      help: "People who find you on Google, Maps or AI search who wouldn't have otherwise. Pick a number you'd believe.",
      min: 1,
      max: 30,
      step: 1,
      initial: 4,
    },
    outputs: {
      month: "New revenue a month",
      year: "Over a year",
      multiple: "Return on $297",
      breakEven: (n: number) => `${n} new customer${n === 1 ? "" : "s"} a month covers it`,
      ads: "$0 in ad spend",
    },
    cta: "Start now",
    note: "An estimate from the numbers you enter, not a forecast. How many new customers you get depends on your market, your competition and where your profile starts, and we don't guarantee rankings or results.",
  },

  math: {
    eyebrow: "The math",
    lead: "Hire a full-time local marketer,",
    accent: "tools included, for $297 a month.",
    body: "An in-house marketer and the tools they need cost about $1,932 a month. Full management does that work every week, with every tool included and a person running it.",
    cta: "See everything we do",
    usual: {
      label: "The usual way",
      sub: "Marketer + software",
      segments: [
        { label: "In-house marketer · $1,500", amount: 1500 },
        { label: "Software · $432", amount: 432 },
      ],
      total: "$1,932",
    },
    ours: {
      label: "With Fynd",
      sub: "Every tool included",
      amount: 297,
      total: "$297",
      saving: "About 85% less",
    },
    per: "/mo",
    note: "Estimated typical monthly cost of an in-house marketer and the separate tools we replace. Priced per Google Business Profile.",
  },

  /** "Already paying for tools?": the navy total card and the table. */
  tools: {
    eyebrow: "Already paying for tools?",
    lead: "Everything we do, and the tools it",
    accent: "replaces",
    sub: "Each of these jobs usually means another subscription. Here's what those tools typically cost on their own. Full management includes every one.",
    card: {
      separately: "Bought separately",
      separatelyValue: "$432",
      ours: "With Fynd",
      included: "Included",
      yearly: {
        lead: "That's about ",
        strong: "$5,184 a year",
        tail: " in software you can cancel, before counting anyone's time.",
      },
      cta: "Start now",
    },
    cols: { job: "What we do", replaces: "Replaces", price: "Typical price" },
    per: "/mo",
    included: "Included",
    rows: [
      {
        icon: "map",
        job: "Google Business Profile",
        does: "Optimized to match top-ranked businesses near you, kept fresh weekly",
        replaces: "Profile management software",
        price: "$49",
      },
      {
        icon: "sparkles",
        job: "AI search",
        does: "Easy for ChatGPT, Gemini, Perplexity and AI Mode to recommend",
        replaces: "AI rank tracker",
        price: "$79",
      },
      {
        icon: "star",
        job: "Reviews",
        does: "Asks customers for reviews by text and replies to every one",
        replaces: "Review management software",
        price: "$99",
      },
      {
        icon: "share",
        job: "Social media",
        does: "Your photos turned into posts for Facebook, Instagram and LinkedIn",
        replaces: "Social media scheduler",
        price: "$49",
      },
      {
        icon: "video",
        job: "YouTube & TikTok",
        does: "Short videos made from your photos and published for you",
        replaces: "AI video maker",
        price: "$39",
      },
      {
        icon: "globe",
        job: "Your website",
        does: "A complete website built for you ($249 once), or a fix list for yours",
        replaces: "Website builder & hosting",
        price: "$39",
      },
      {
        icon: "chart",
        job: "Rank tracking & reports",
        does: "Google Maps heatmaps, AI rankings and a monthly report",
        replaces: "Google Maps rank tracker",
        price: "$49",
      },
      {
        icon: "pen",
        job: "Content",
        does: "Every post, reply and description written for you",
        replaces: "AI writing tool",
        price: "$29",
      },
    ],
    /** The row no tool replaces: the person. */
    manager: {
      icon: "chat",
      job: "Account manager",
      does: "A person who messages you whenever something's needed to improve your rankings",
      replaces: "No separate tool does this",
      only: "Only with Fynd",
    },
    total: { label: "Total, bought separately", sub: "8 tools, 8 logins, 8 bills", value: "$432" },
    note: "Typical monthly prices for a standalone tool in each category. Actual prices vary by provider and plan.",
  },

  /**
   * The free Google Business Profile audit (Luke, Nov 17, 2026): sign in
   * with Google, pick the profile, get a report. The public URL is the
   * one the tool says to put behind a button. Its `/light-audit/search`
   * URL is for running audits on leads yourself or a full embed.
   */
  audit: {
    url: auditUrl,
    eyebrow: "Free profile audit",
    lead: "Not sure how your profile stacks up?",
    accent: "Get a free audit.",
    body: "A full report on your Google Business Profile: what's working, what's missing and what's holding you back.",
    points: [
      "Sign in with Google and pick your profile",
      "A full report on your whole profile",
      "Free. No card, no call.",
    ],
    cta: "Run my free audit",
    newTabSr: "(opens in a new tab)",
  },

  /**
   * "Great local & AI SEO starts with a great website": navy, with the
   * drawn site. ILLUSTRATION, the fictional salon; the "built while you
   * set up" badge is the label. The site is NOT part of the $297: it is
   * a one-time $249 add-on (Luke, Nov 3, 2026); hosting, widgets and the
   * scan of an existing site stay in the plan.
   */
  website: {
    badge: "Website & AI SEO · $249 one time",
    lead: "Great local and AI SEO starts with a great website.",
    accent: "So we'll build you one.",
    body: "Your website is one of the main things Google and AI assistants look at when they decide which local businesses to show. If you need one, we build you a fast, fully optimized site while you set up, for a one-time $249. Hosting and updates are part of your plan after that.",
    points: [
      { icon: "map", text: "Google uses it to understand what you do and where you do it" },
      { icon: "chat", text: "ChatGPT, Gemini and Google AI Mode read it before they recommend you" },
      { icon: "phone", text: "Customers check it before they call or book" },
    ],
    mock: {
      builtLabel: "Built while you set up",
      checks: "SEO check passed · published",
      domain: "northsidehair.com",
      live: "Live",
      brand: "Northside",
      brandSub: "Hair Studio",
      nav: ["Services", "Stylists", "Reviews", "About"],
      navCta: "Book online",
      kicker: "Northside · Cut · Colour · Extensions",
      headline: { lead: "Hair done properly,", accent: "in Northside." },
      sub: "Cuts, balayage and extensions by stylists who've done it for years. Book online in a minute.",
      cta: "Book online",
      secondary: "See our work →",
      rating: "4.6 · 23 Google reviews",
      promise: { title: "Walk-ins", sub: "welcome on weekdays" },
      review: { initials: "DK", quote: "“Best balayage I've had. Booked again before I left.”", who: "Dana K. · ★★★★★" },
      photoLabel: "Balayage · Northside",
      servicesEdit: "Edit services",
      servicesTitle: "What we do",
      servicesAll: "All services →",
      services: [
        { name: "Cut and finish", note: "Consultation, cut and blow-dry, usually under an hour." },
        { name: "Balayage", note: "Hand-painted colour that grows out softly." },
        { name: "Extensions", note: "Consultation first, fitted in one visit." },
      ],
      phone: {
        time: "9:41",
        kicker: "Northside · Cut · Colour",
        headline: "Hair done properly, in Northside.",
        cta: "Book online",
        rating: "★★★★★ 4.6 · 23 reviews",
      },
      edit: { request: "Add a section about our walk-in hours", button: "Update" },
    },
    /** The phone toggle between the two options (screen readers only). */
    pickerLabel: "Choose a website option",
    options: [
      {
        label: "Option 1",
        title: "Have us build your website",
        pill: "Recommended · $249 one time",
        items: [
          "Built for you while you set up, $249 once",
          "Fast, mobile-first and multi-page",
          "SEO and AI-ready on every page",
          "Auto-adds new reviews & photos",
          "Live on your domain in one click",
          "Edit anything just by asking",
        ],
        note: "Yours to keep. Hosted, updated and fed with new reviews and photos as part of your plan.",
      },
      /**
       * The path we steer away from (Luke, Nov 3, 2026: the section's job
       * is to move people onto our site). Drawn muted, the items are what
       * it costs them, and the note hands them back to option 1.
       */
      {
        label: "Option 2",
        title: "Keep your current website",
        pill: "Not recommended",
        tone: "warn",
        items: [
          "We can only scan it and list what to fix. Someone still has to fix it",
          "If it's slow or not built for phones, Google and AI mark you down every day it stays that way",
          "Fresh reviews, photos and posts only show where a widget fits",
          "Everything else we do lands softer on a site we didn't build",
        ],
        note: "Our advice: switch. The site is built while you set up, and it's $249 once.",
      },
    ],
  },

  /** "Every day you wait, a competitor gets the call" and the pricing card, at #convert. */
  pricing: {
    kicker: "Full management",
    lead: "Every day you wait,",
    accent: "a competitor gets the call.",
    sub: "Start today. Your baseline is ready in minutes, and work starts on your profile within one business day of connecting Google.",
    card: {
      label: "One simple price",
      per: "/ month",
      perNote: "per Google Business Profile",
      pill: "$297 today · then $297 a month from now",
      explain: "A Google Business Profile is your listing on Google Search & Maps, one for each location. More than one? Each profile is $297 a month.",
      allIn: {
        title: "All-in price. No surprise token, credit or reporting bills.",
        body: "Every AI and reporting cost is included in your monthly price. We don't charge for tokens.",
      },
      includedLine: {
        label: "Included:",
        text: "A full profile optimization first, then posts, reviews, website hosting and reporting every month.",
      },
      checks: [
        "The one-time optimization, done first",
        "Every feature listed below",
        "No contracts. Cancel anytime.",
        "Your data is safe and secure",
        "Real humans when you need support",
      ],
      cta: "Start for $297",
      ctaNote: "Billed monthly · No contract · Cancel anytime",
      anchorNote: "Charged today, then on the same day each month.",
      onceLine: { lead: "Only need it optimized once?", label: "Check it out here", href: "/optimize#convert" },
    },
  },

  /** /manage/welcome — after the $297 goes through. */
  welcome: {
    heading: "Paid. Here's what happens next.",
    sub: "Nothing else to fill in right now. Setup is about 20 minutes, and we'll send you the link.",
    steps: [
      {
        when: "Within a day",
        body: "You get an email with the link to connect the Google account that manages your profile and a short form about the business.",
      },
      {
        when: "One business day after",
        body: "Your profile is optimized first, every section checked and filled in. Then the first posts and review replies are ready, on autopilot or waiting for your OK, whichever you chose.",
      },
      {
        when: "Day 30",
        body: "Your first report, measured against the baseline we take the day you connect.",
      },
    ],
    helpLine: "Questions? Reply to the first email you get from us.",
  },

  /**
   * "Every local SEO feature, in plain English": the full table, every
   * group open. Paige's list trimmed to what Fynd offers: review requests
   * by text only, no citations add-on, no users / integrations / support /
   * white-label groups.
   */
  features: {
    eyebrow: (n: number) => `All ${n} features`,
    heading: "Every feature, in plain English",
    sub: "Everything below is included in your $297 a month. Nothing is an add-on.",
    cta: "Start now",
    groupCount: (n: number) => `${n} features`,
    included: "Included",
    /** The hint beside each group's plus button, from md. */
    open: "See what's inside",
    close: "Close",
    groups: [
      {
        icon: "map",
        title: "Google Business Profile optimization",
        items: [
          { name: "Optimize business description", means: "Rewritten so Google knows exactly what you do and where you do it." },
          { name: "Optimize services list", means: "Every service you offer gets listed, so you show up for more searches." },
          { name: "Optimize service descriptions", means: "Each service gets a clear, keyword-rich description." },
          { name: "Optimize attributes", means: "Details like “walk-ins welcome” or “wheelchair accessible” filled in, so you match more filters." },
          { name: "Optimize social links", means: "Your social profiles linked, so customers can find you everywhere." },
        ],
      },
      {
        icon: "star",
        title: "Reputation management",
        items: [
          { name: "Link to get more reviews", means: "A simple link, texted to customers, so they review you in one tap." },
          { name: "Automated review replies", means: "Every review answered in your voice, with the right keywords." },
          { name: "Auto flag bad reviews", means: "You hear about negative reviews right away, so you can step in." },
          { name: "Auto follow-up to get more", means: "Customers who didn't leave a review get a friendly reminder by text." },
          { name: "Turn five-star reviews into social posts", means: "Your best reviews become posts that show off your work." },
          { name: "See why you're not getting reviews", means: "Find out where requests stall and what to fix." },
          { name: "Backup of your Google reviews", means: "Your reviews are saved, so you never lose your reputation." },
        ],
      },
      {
        icon: "chart",
        title: "Rank tracking & reporting",
        items: [
          { name: "Automated monthly heatmap reporting", means: "See where you rank across your whole service area, every month." },
          { name: "Before & after ranking heatmaps", means: "See exactly how far you've climbed since your baseline." },
          { name: "Track up to 10 keywords", means: "Follow the searches that bring you the most customers." },
          { name: "AI rank reports for Gemini, ChatGPT, Perplexity, Grok, Llama and Claude", means: "Know whether AI assistants recommend you, and whether it's improving." },
          { name: "See all completed actions", means: "A clear log of everything done for you." },
        ],
      },
      {
        icon: "users",
        title: "Competitor analysis",
        items: [
          { name: "See who your top competitors are", means: "Know exactly who's getting the customers you want." },
          { name: "Momentum tracking", means: "See how fast competitors get reviews and photos compared with you." },
          { name: "Competitor breakdown", means: "See what top-ranked competitors do differently." },
        ],
      },
      {
        icon: "zap",
        title: "Google Business Profile automations",
        items: [
          { name: "Automated image uploads", means: "Your photos go up on a steady schedule." },
          { name: "Automated video uploads", means: "Videos added to your profile automatically." },
          { name: "Automated posts & updates", means: "Fresh posts go live every week." },
          { name: "Automated review replies", means: "Reviews answered fast, without you lifting a finger." },
          { name: "Automated offers", means: "Promotions posted when you have something to offer." },
          { name: "Automated strategy adjustments", means: "Tactics change as Google changes how it ranks businesses." },
        ],
      },
      {
        icon: "bell",
        title: "Your account manager",
        items: [
          { name: "Weekly progress updates", means: "A short note each week on what got done and what's next." },
          { name: "Google Business Profile change alerts", means: "You're told right away if something on your profile changes." },
          { name: "Automated report sending", means: "Your monthly report lands in your inbox." },
          { name: "Proactive review reminders", means: "A nudge when it's time to collect more reviews." },
          { name: "Proactive image reminders", means: "A nudge when fresh photos would help you rank." },
          { name: "Approval requests", means: "We ask first whenever something needs your OK." },
          { name: "Appreciation messages", means: "You hear about the wins, like new milestones and great reviews." },
        ],
      },
      {
        icon: "share",
        title: "Automated social media posting",
        items: [
          { name: "Facebook posts", means: "Your updates shared to Facebook automatically." },
          { name: "Instagram posts", means: "Your photos posted to Instagram for you." },
          { name: "LinkedIn posts", means: "Stay visible on LinkedIn without logging in." },
          { name: "YouTube videos", means: "Videos published to your YouTube channel." },
          { name: "TikTok videos", means: "Short videos posted to TikTok for you." },
        ],
      },
      {
        icon: "video",
        title: "Video automation",
        items: [
          { name: "Auto create videos", means: "Short videos made from your photos." },
          { name: "Auto upload to your Google profile", means: "Videos added to your Google Business Profile." },
          { name: "Auto upload to YouTube", means: "Published to YouTube for you." },
          { name: "Auto upload to TikTok", means: "Published to TikTok for you." },
          { name: "Auto upload to LinkedIn", means: "Shared on LinkedIn too." },
          { name: "Auto-written descriptions", means: "Every video gets a title and description that help you get found." },
        ],
      },
      {
        icon: "camera",
        title: "Image optimization",
        items: [
          { name: "Auto geotag images", means: "Location data added so Google ties your photos to your area." },
          { name: "Drip images onto your profile", means: "Photos go up a few at a time, the way Google likes." },
          { name: "Auto-add metadata", means: "Each photo labelled so search engines understand it." },
          { name: "Send photos however is easiest", means: "Text them over, send a link or share a folder. We take it from there." },
        ],
      },
      {
        icon: "layout",
        title: "Website widgets",
        items: [
          { name: "Add posts to your website", means: "Your latest Google posts appear on your own site." },
          { name: "Add reviews to your website", means: "Show off your newest reviews automatically." },
          { name: "Add images to your website", means: "Your newest photos show up on your site." },
          { name: "Structured schema markup", means: "Behind-the-scenes code that helps AI assistants understand and recommend you." },
          { name: "FAQ section", means: "Answers to common questions that help you show up in more searches." },
        ],
      },
    ],
  },

  /** Paige's FAQ, minus the trial, agency and citations questions. */
  faq: {
    eyebrow: "FAQ",
    heading: "Questions about full management",
    sub: "Straight answers about pricing, setup and how it works.",
    items: [
      {
        q: "What's included in the $297?",
        a: "It starts with a full one-time optimization of your profile, the same work as the $99 update, so everything is correct before the ongoing work begins. Then everything on this page: setup, your baseline heatmap and AI visibility check, profile optimization, posts, photos, review requests and replies, social, video, website hosting and widgets, and the monthly report. One price per Google Business Profile. The only extra is a website build, if you want one: a one-time $249.",
      },
      {
        q: "Do I still need the $99 optimization?",
        a: "No. Every subscription starts with it. The profile is optimized first, every section checked and filled in, and only then do the posts, photos and review replies begin. If you've already had the $99 update, we check it over and the recurring work starts right away.",
      },
      {
        q: "When do I see results?",
        a: "You get your baseline the day you connect, so every improvement is measured from day one. Rankings usually move over 30 to 90 days, and your first monthly report compares everything with your baseline.",
      },
      {
        q: "How long does setup take, and what do I do after that?",
        a: "About 20 minutes, once. You connect your Google Business Profile, tell us about your business and choose autopilot or approve-first. After that we only need two things from you: a few new photos now and then, and a heads-up when hours, services or offers change. Posts, review replies, AI search, website SEO and reporting run on their own.",
      },
      {
        q: "Is this a tool I have to log into every day?",
        a: "No. It works like a marketing employee, not software you operate. The work gets done and you get simple updates. Log in whenever you like to see results or approve content first.",
      },
      {
        q: "Will you post anything without my OK?",
        a: "Only if you want. Choose full autopilot, or approve every post and reply before it goes out. You can switch at any time.",
      },
      {
        q: "Is it safe for my Google Business Profile?",
        a: "Yes. Only practices within Google's guidelines: a complete profile, regular posts and photos, real reviews, a website that matches. Nothing that would put the profile at risk.",
      },
      {
        q: "Do I need any SEO or marketing experience?",
        a: "No. We learn about your business during setup and make the decisions. If we need something from you, we ask.",
      },
      {
        q: "Is this just a Google Business Profile service?",
        a: "No. Your Google Business Profile is the foundation, so we start there. It also covers AI search visibility, reviews, social posts on Facebook, Instagram and LinkedIn, videos for YouTube and TikTok, your website and reporting, with the software for each built in.",
      },
      {
        q: "How do I rank higher on Google Maps?",
        a: "Google ranks local results on relevance, distance and prominence. You can't change distance, but you can improve the other two: a complete, accurate profile, fresh posts and photos, steady new reviews with replies, and a website that matches your profile. That's the work we do every week, and the heatmaps show your Maps rankings across your whole area.",
      },
      {
        q: "Can you help me get recommended by ChatGPT, Gemini and Google AI Mode?",
        a: "Yes. We publish your content in the places AI assistants draw from, keep your business details consistent, and report each month whether ChatGPT, Gemini, Perplexity, Claude, Grok and Llama recommend you. Most local searches still happen on Google, so Google comes first and AI alongside it.",
      },
      {
        q: "How are my rankings tracked?",
        a: "Up to 10 searches, with Google Maps heatmaps that show where you rank across your whole area, before-and-after comparisons, and AI rank reports for ChatGPT, Gemini, Perplexity, Grok, Llama and Claude. The report goes out every month.",
      },
      {
        q: "Do you charge for AI usage or tokens?",
        a: "No. $297 a month includes every AI and reporting cost. No tokens, credits or surprise bills.",
      },
      {
        q: "I have more than one location.",
        a: "Each Google Business Profile is $297 a month. Add as many as you like.",
      },
      {
        q: "Does it come with a website?",
        a: "Building one is a one-time $249, not part of the $297. For that, while you set up, we build a complete, multi-page website in the background, fast, mobile-first and SEO-ready on every page, that you can put live on your own domain in one click. Hosting is included in your plan after that. You can keep your current site instead, but we don't recommend it: we can only tell you what to fix, not fix it, and it holds the rest of the work back.",
      },
      {
        q: "Can I keep my current website?",
        a: "You can, but we don't recommend it. We can scan it and tell you what to fix, and add widgets for fresh reviews, photos and posts where they fit, but we can't rebuild it, and a slow or desktop-only site holds back everything else on this page. Switching is a one-time $249 and the site is built while you set up.",
      },
      {
        q: "Is there a contract?",
        a: "No. $297 a month, per profile, cancel anytime. You're charged when you sign up, then on the same day each month from then.",
      },
      {
        q: "Do I keep control of the profile?",
        a: "Yes. It stays on your Google account. You can remove our access in two clicks.",
      },
      {
        q: "How do I get help?",
        a: "Reply to any message from us and a person answers. When it's easier to show than tell, we'll jump on a screen-share call.",
      },
    ],
  },

  /** The closer, under the Fynd mark. */
  finalCta: {
    lead: "Stop managing your profile.",
    accent: "Start answering the phone.",
    cta: "Start now",
    note: "$297 a month per profile · No contract · Cancel anytime",
    notReady: "Not ready?",
    callLink: "Book a call",
    once: { lead: "Just want it fixed once?", label: "See the $99 update", href: "/optimize" },
  },

  stickyCta: "Start now",
} as const;

/**
 * /growth — the call-booking funnel (Luke, Nov 23, 2026: "a site like
 * alveradigital.com/growth, but one that resembles our offer and
 * branding", same structure). Section for section, in that page's order:
 * hero with the video -> the two-question card that ends in the booking
 * calendar -> client proof (real quotes only) -> four owner questions ->
 * what's included -> the one-line total. Sticky pill back to the card.
 *
 * The offer is the growth plan: full management at $297/mo, and the
 * website (the $249 build everywhere else) built FREE (Luke, Nov 23,
 * 2026: "if they sign up for the $297 growth plan, we do their website
 * for free"). Only this page makes that offer; /manage still says $249.
 * Every line in `included` is a deliverable `manage.features` or the
 * manage FAQ already lists; don't add one the platform doesn't do.
 * Hosting: the manage FAQ says it's in the plan once the site is built.
 */
export const growth = {
  hero: {
    line1: "Get found in every town you serve.",
    line2: "We do the work. You answer the phone.",
    sub: "Your Google profile run for you, reviews on autopilot, AI search, and a complete multi-page website built free. All for $297 a month. No contract, cancel anytime.",
    /** The video's mute button. */
    unmute: "Tap to unmute",
    mute: "Mute",
    /**
     * The VSL's frame if there's no video (Luke, Nov 23, 2026: "add in a
     * placeholder where the VSL will go"); since Dec 1, 2026 only when
     * NEXT_PUBLIC_GROWTH_VIDEO_SRC is set empty. Not a button: nothing
     * plays, so nothing invites a click.
     */
    placeholder: "Video coming soon",
  },

  quiz: {
    cta: "I'm ready for more customers",
    ctaNote: "2 quick questions · about 20 seconds",
    step: (n: number) => `Step ${n} of 2`,
    back: "Back",
    revenue: {
      question: "How much revenue does your business bring in every month?",
      legend: "Monthly revenue",
      suffix: "/month",
      options: ["Under $5K", "$5–10K", "$10–25K", "$25–50K", "$50K+"],
    },
    details: {
      heading: "Last step. Where should we reach you?",
      firstName: "First name",
      firstNamePlaceholder: "Jamie",
      phone: "Mobile",
      phonePlaceholder: "(555) 123-4567",
      business: "Business name",
      businessPlaceholder: "Main Street Plumbing",
      submit: "Book my free call",
      submitting: "One moment…",
      consent:
        "By tapping 'Book my free call' you agree to calls and texts from Fynd about your request. Msg & data rates may apply. Reply STOP to opt out.",
      errors: {
        firstName: "Add your first name.",
        phone: "Add a mobile number we can text.",
        business: "Add your business name.",
      },
    },
  },

  proof: {
    /** Under the quotes, or alone when there are none yet. */
    priceLine: "Your website is built free. Everything is $297 a month.",
  },

  faq: {
    lead: "Questions owners",
    accent: "ask",
    items: [
      {
        q: "Been burned by an agency?",
        a: "No contract and cancel anytime. Your Google profile stays on your Google account, and you can remove our access in two clicks. Reply to any message from us and a person answers.",
      },
      {
        q: "How much work is it for me?",
        a: "About 20 minutes, once, to connect your profile and tell us about your business. After that, a few new photos now and then and a heads-up when hours or services change. Posts, review replies, AI search and reporting run on their own.",
      },
      {
        q: "Will it actually get me found?",
        a: "Google ranks local businesses on relevance, distance and prominence. We work on the two you can change every week: a complete profile, fresh posts and photos, steady new reviews with replies, and a website that matches. Your monthly heatmap shows where you rank across your whole area.",
      },
      {
        q: "Will you post anything without my OK?",
        a: "Only if you want. Choose full autopilot, or approve every post and reply before it goes out. You can switch at any time.",
      },
    ],
  },

  included: {
    lead: "What's",
    accent: "included",
    groups: [
      {
        title: "Website",
        items: [
          "A complete multi-page website, built free while you set up",
          "Fast, mobile-first and SEO-ready on every page",
          "Live on your own domain in one click",
          "Hosting included in your plan",
          "Your newest reviews, photos and Google posts shown on the site",
          "Schema markup and an FAQ section that help AI assistants recommend you",
        ],
      },
      {
        title: "Google Business Profile",
        items: [
          "A full optimization first: description, services, attributes, links",
          "Fresh posts every week",
          "Photos geotagged and added on a steady schedule",
          "Offers posted when you have something to promote",
          "Alerts if anything on your profile changes",
        ],
      },
      {
        title: "Reviews",
        items: [
          "A review link texted to your customers",
          "Friendly follow-up for anyone who didn't leave one",
          "Every review answered in your voice",
          "Bad reviews flagged to you right away",
          "Five-star reviews turned into social posts",
        ],
      },
      {
        title: "AI search & rankings",
        items: [
          "Up to 10 searches tracked",
          "Monthly Google Maps heatmaps, before and after",
          "AI rank reports for ChatGPT, Gemini, Perplexity, Claude, Grok and Llama",
          "Your top competitors and how fast they're moving",
        ],
      },
      {
        title: "Social & video",
        items: [
          "Posts to Facebook, Instagram and LinkedIn",
          "Short videos made from your photos",
          "Published to YouTube, TikTok and your Google profile",
        ],
      },
      {
        title: "Reporting & support",
        items: [
          "A monthly report in your inbox",
          "A weekly note on what got done",
          "A real person who answers when you reply",
        ],
      },
    ],
    total:
      "Website + Google profile + reviews + AI search + social. All for $297 a month, website free.",
  },

  stickyCta: "I'm ready for more customers",
} as const;

/**
 * Rating pages — fynnd.co/rate/<slug>, one per client.
 *
 * The link a client texts or emails their customers after a job. Five stars
 * goes straight to the client's Google review form. One to four stars opens
 * a private feedback form whose answer is emailed to the client, and that
 * form still carries a plain "post it on Google instead" link.
 *
 * That link is the compliance line, not decoration. Google's review policy
 * forbids "review gating" (steering only happy customers to Google), and
 * Fynd's own FAQ (`reviews.faq` in copy.ts) promises clients we don't do
 * it: "The private-feedback path is an additional channel, not a filter."
 * Removing the link would turn this into a gate and put the client's
 * profile at risk. Don't remove it.
 *
 * Adding a client is one entry in `ratingPages`. The page uses the
 * client's look (name, logo, accent color), not Fynd's: it is their page.
 * Fynd shows only in the footer line.
 */

export type RatingPage = {
  /** The URL segment: fynnd.co/rate/<slug>. Lowercase, hyphens. */
  slug: string;
  businessName: string;
  /**
   * The Google review link. Either the Place ID (from Google's Place ID
   * finder; the page builds the write-review URL) or a full review URL
   * such as the g.page/r/…/review link from the Business Profile's
   * "Ask for reviews" button. Set exactly one.
   */
  google: { placeId: string } | { reviewUrl: string };
  /** Who gets the private feedback by email. At least one. */
  notifyEmails: string[];
  /** Optional logo in /public, e.g. "/rate/pro-pressure-washing.png". */
  logo?: string;
  /** Brand color for the stars' hover, the buttons and the header band. */
  accent?: string;
  /** Text on the accent color. Pick whichever of white/navy passes 4.5:1. */
  accentInk?: string;
  /** Only rendered in `next dev` (a fictional stand-in for previewing). */
  devOnly?: boolean;
};

export const ratingPages: RatingPage[] = [
  {
    slug: "example",
    businessName: "Example Pressure Washing",
    google: { reviewUrl: "https://www.google.com/maps" },
    notifyEmails: ["feedback@example.com"],
    accent: "#0B63CE",
    accentInk: "#FFFFFF",
    devOnly: true,
  },
  {
    // Luke's own test page: feedback really sends, to his inbox.
    slug: "test",
    businessName: "Fynd Test Business",
    google: { reviewUrl: "https://www.google.com/maps" },
    notifyEmails: ["luke@gradydigital.com"],
    accent: "#0B132B",
    accentInk: "#FFFFFF",
    devOnly: true,
  },
];

export const googleReviewUrl = (page: RatingPage) =>
  "placeId" in page.google
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(page.google.placeId)}`
    : page.google.reviewUrl;

export const findRatingPage = (slug: string): RatingPage | null => {
  const page = ratingPages.find((p) => p.slug === slug);
  if (!page) return null;
  if (page.devOnly && process.env.NODE_ENV !== "development") return null;
  return page;
};

/** Every string the page and the email print. `{business}` is filled in. */
export const ratingCopy = {
  metaTitle: "How did we do? · {business}",
  ask: {
    heading: "How was your experience with {business}?",
    sub: "Tap a star to rate us.",
    starLabel: (n: number) => `${n} star${n === 1 ? "" : "s"}`,
  },
  toGoogle: {
    heading: "Thank you!",
    body: "Taking you to Google to share your review…",
    fallback: "Not moving? Open Google reviews",
  },
  feedback: {
    heading: "We're sorry we missed the mark",
    sub: "Tell us what happened and the owner will read it personally.",
    message: "What could we have done better?",
    messagePlaceholder: "Tell us what happened",
    name: "Your name",
    contact: "Phone or email (optional, if you'd like a reply)",
    submit: "Send feedback",
    sending: "Sending…",
    error: "That didn't send. Please try again.",
    changeRating: "Change rating",
    googleLead: "Prefer to post publicly?",
    googleLink: "Leave a Google review instead",
  },
  thanks: {
    heading: "Thank you for telling us",
    body: "Your feedback went straight to the owner. If you left contact details, expect to hear back soon.",
  },
  footer: "Powered by Fynd",
  email: {
    subject: (stars: number, name: string | null) =>
      `New private feedback: ${stars} star${stars === 1 ? "" : "s"}${name ? ` from ${name}` : ""}`,
    heading: "A customer left private feedback",
    intro:
      "This came in through your rating page. It was not posted publicly. Reaching out quickly is the best chance to make it right.",
    rating: "Rating",
    name: "Name",
    contact: "Contact",
    message: "Feedback",
    none: "(not given)",
  },
};

export const fill = (s: string, page: RatingPage) => s.replaceAll("{business}", page.businessName);

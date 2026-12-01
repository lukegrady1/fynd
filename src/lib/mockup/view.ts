import { Wrench, type LucideIcon } from "lucide-react";
import type { PlaceData, PlacePhoto, PlaceReview } from "./places";
import { tradeConfigs, type TradeConfig } from "./trades";
import type { Mockup } from "./types";
import { fill, hashString, kebab } from "./format";

/**
 * Everything the mockup pages render, resolved once: stored record + live
 * Google data + trade copy. A section the data can't support comes out
 * empty here and the page leaves it out.
 */

export type MockupService = { name: string; slug: string; blurb?: string; icon: LucideIcon };

/** A nav item: a link, or a dropdown of links. Plain data so it can cross into the client Header. */
export type NavLink = { label: string; href: string; external?: boolean };
export type NavItem = NavLink | { label: string; children: NavLink[]; footer?: NavLink };

export type MockupView = {
  m: Mockup;
  t: TradeConfig;
  /** Fills {name}, {city}, {state}, {phone}. */
  f: (template: string) => string;
  /** "/mockup/<slug>" — every internal link is built on this. */
  base: string;
  services: MockupService[];
  hero?: PlacePhoto;
  about?: PlacePhoto;
  gallery: PlacePhoto[];
  rating?: { value: number; count: number };
  reviews: PlaceReview[];
  mapsUri?: string;
  writeReviewUri: string;
  hours?: string[];
  /** Some Google content (a photo, the rating or a review) is on the page. */
  fromGoogle: boolean;
  /** Pages that only exist when there is something real behind them. */
  hasWork: boolean;
  hasReviews: boolean;
};

/** Below this many Google photos, stock photos fill in (MOCKUP_BUILD.md, hard requirement 1). */
const MIN_GOOGLE_PHOTOS = 3;
/** The hero badge only shows for a real number of reviews. */
const MIN_REVIEWS_FOR_BADGE = 3;

/**
 * The business's own services when the record has them (from the lead
 * export), matched to the trade's icon and blurb where the name lines up;
 * otherwise the trade's standard list.
 */
const resolveServices = (m: Mockup, t: TradeConfig): MockupService[] => {
  const withSlug = (s: Omit<MockupService, "slug">) => ({ ...s, slug: kebab(s.name) });
  if (!m.services?.length) return t.services.map(withSlug);
  return m.services.map((name) => {
    const known = t.services.find((s) => s.name.toLowerCase() === name.toLowerCase());
    return withSlug(known ? { ...known, name } : { name, icon: Wrench });
  });
};

export const buildView = (m: Mockup, place: PlaceData | null): MockupView => {
  const t = tradeConfigs[m.trade];
  const fields = { name: m.businessName, city: m.city, state: m.state, phone: m.phone };
  const f = (template: string) => fill(template, fields);

  const google = place?.photos ?? [];
  // Under 3 Google photos, stock fills the hero and About only, rotated by
  // slug so neighbouring leads in the same trade don't open on the same shot.
  // The gallery and the Our Work page are Google photos or nothing.
  const start = hashString(m.slug);
  const stock = t.stockPhotos.map((_, i, all) => ({ url: all[(start + i) % all.length] }));
  const backdrops: PlacePhoto[] = google.length >= MIN_GOOGLE_PHOTOS ? google : [...google, ...stock];

  const value = place?.rating ?? m.csvRating;
  const count = place?.reviewCount ?? m.csvReviewCount ?? 0;
  const rating = value !== undefined && count >= MIN_REVIEWS_FOR_BADGE ? { value, count } : undefined;
  const reviews = (place?.reviews ?? []).slice(0, 5);

  const mapsUri =
    place?.mapsUri ?? `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${m.placeId}`;

  return {
    m,
    t,
    f,
    base: `/mockup/${m.slug}`,
    services: resolveServices(m, t),
    hero: backdrops[0],
    about: backdrops[1],
    gallery: google.length >= MIN_GOOGLE_PHOTOS ? google.slice(2, 8) : [],
    rating,
    reviews,
    mapsUri,
    writeReviewUri: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(m.placeId)}`,
    hours: place?.hours?.length ? place.hours : undefined,
    fromGoogle: Boolean(place && (google.length || place.reviews.length || place.rating !== undefined)),
    hasWork: google.length >= MIN_GOOGLE_PHOTOS + 1,
    hasReviews: Boolean(rating || reviews.length),
  };
};

/** The nav, in North & Oak's order. Our Work and Reviews only when there is something behind them. */
export const buildNav = (v: MockupView): NavItem[] => {
  const b = v.base;
  const items: NavItem[] = [];
  if (v.hasWork) items.push({ label: "Our Work", href: `${b}/our-work` });
  items.push({
    label: "Services",
    children: v.services.map((s) => ({ label: s.name, href: `${b}/services/${s.slug}` })),
    footer: { label: "View all services →", href: `${b}/services` },
  });
  items.push({
    label: "About",
    children: [
      { label: "Our Story", href: `${b}/about` },
      ...(v.hasReviews ? [{ label: "Reviews", href: `${b}/reviews` }] : []),
    ],
  });
  items.push({ label: "Service Areas", href: `${b}/service-areas` });
  if (v.hasReviews) {
    items.push({
      label: "Reviews",
      children: [
        { label: "Read Reviews", href: `${b}/reviews` },
        { label: "Leave a Review", href: v.writeReviewUri, external: true },
      ],
    });
  }
  items.push({
    label: "Contact",
    children: [
      { label: "Contact Form", href: `${b}/contact` },
      { label: v.m.phone, href: `tel:${v.m.phoneE164}` },
    ],
  });
  return items;
};

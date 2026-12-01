/**
 * Trade website mockups (/mockup/<slug>). Built from MOCKUP_BUILD.md.
 *
 * A `Mockup` is the only thing stored per business (data/mockups/<slug>.json).
 * Google's Places terms allow storing the place_id permanently and nothing
 * else, so photos, reviews and ratings are NOT in here: they are fetched live
 * at render time (src/lib/mockup/places.ts). `csvRating`/`csvReviewCount` come
 * from our own scraped lead sheet and are only a fallback for the badge.
 */

export type Trade = "plumbing" | "hvac" | "electrical";

export const TRADES: readonly Trade[] = ["plumbing", "hvac", "electrical"];

export type Mockup = {
  slug: string;
  placeId: string;
  trade: Trade;
  /** From the CSV, cleaned: title case if it was ALL CAPS, no trailing LLC/Inc. */
  businessName: string;
  /** Display format, (555) 555-5555. */
  phone: string;
  phoneE164: string;
  city: string;
  state: string;
  lat?: number;
  lng?: number;
  csvRating?: number;
  csvReviewCount?: number;
  /**
   * The business's own services, if the lead export carries them (a
   * `services` column, ";"- or "|"-separated). The Places API does not
   * return a profile's services, so most records have none and the trade's
   * list is used instead.
   */
  services?: string[];
  /** 0–2, picks the copy variant: hash(slug) % 3. */
  variant: number;
  createdAt: string;
};

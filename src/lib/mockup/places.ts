import "server-only";

/**
 * Live Google Business Profile data for a mockup, from the Places API (New).
 *
 * Google's terms let us keep the place_id and nothing else, so this is fetched
 * at render time and never written anywhere. The only cache is a short
 * in-memory one, which also dedupes the page, generateMetadata and the OG
 * image route asking for the same place at once.
 *
 * Never throws. A failed, slow or misconfigured call returns `null` and the
 * page renders from the stored record and stock photos; a lead must never see
 * a 500. GOOGLE_MAPS_API_KEY is read here only, on the server.
 */

export type PlacePhoto = {
  url: string;
  /** "Photo: Jane Doe" — Google requires showing who took it. */
  attribution?: string;
  attributionUri?: string;
};

export type PlaceReview = {
  author: string;
  authorUri?: string;
  rating: number;
  text: string;
  when: string;
};

export type PlaceData = {
  name?: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  reviews: PlaceReview[];
  photos: PlacePhoto[];
  hours?: string[];
  mapsUri?: string;
  closedPermanently: boolean;
};

const FIELD_MASK = [
  "id",
  "displayName",
  "nationalPhoneNumber",
  "formattedAddress",
  "addressComponents",
  "rating",
  "userRatingCount",
  "reviews",
  "photos",
  "regularOpeningHours",
  "googleMapsUri",
  "businessStatus",
].join(",");

const TIMEOUT_MS = 4000;
const PHOTO_COUNT = 6;
const TTL_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 300;

type RawPlace = {
  displayName?: { text?: string };
  nationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  reviews?: {
    rating?: number;
    text?: { text?: string };
    originalText?: { text?: string };
    relativePublishTimeDescription?: string;
    authorAttribution?: { displayName?: string; uri?: string };
  }[];
  photos?: {
    name: string;
    authorAttributions?: { displayName?: string; uri?: string }[];
  }[];
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  googleMapsUri?: string;
  businessStatus?: string;
};

const cache = new Map<string, { at: number; value: Promise<PlaceData | null> }>();

const apiKey = () => process.env.GOOGLE_MAPS_API_KEY?.trim() || null;

const fetchPhotoUri = async (photoName: string, key: string): Promise<string | null> => {
  const url = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=1600&skipHttpRedirect=true&key=${encodeURIComponent(key)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    if (!res.ok) return null;
    const body = (await res.json()) as { photoUri?: string };
    return body.photoUri ?? null;
  } catch {
    return null;
  }
};

const load = async (placeId: string): Promise<PlaceData | null> => {
  const key = apiKey();
  if (!key) {
    console.error("[mockup] GOOGLE_MAPS_API_KEY is not set; rendering without Google data");
    return null;
  }
  if (!/^[A-Za-z0-9_-]+$/.test(placeId)) return null;

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELD_MASK },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[mockup] Place Details ${res.status} for ${placeId}: ${body.slice(0, 300)}`);
      return null;
    }
    const place = (await res.json()) as RawPlace;

    const rawPhotos = (place.photos ?? []).slice(0, PHOTO_COUNT);
    const uris = await Promise.all(rawPhotos.map((p) => fetchPhotoUri(p.name, key)));
    const photos: PlacePhoto[] = [];
    rawPhotos.forEach((p, i) => {
      const url = uris[i];
      if (!url) return;
      const author = p.authorAttributions?.[0];
      photos.push({ url, attribution: author?.displayName, attributionUri: author?.uri });
    });

    // Only 4–5 star reviews with words in them; everything else is left out.
    const reviews: PlaceReview[] = (place.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName?.trim() ?? "",
        authorUri: r.authorAttribution?.uri,
        rating: r.rating ?? 0,
        text: (r.text?.text ?? r.originalText?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
      }))
      .filter((r) => r.rating >= 4 && r.text.length > 0 && r.author.length > 0);

    return {
      name: place.displayName?.text,
      phone: place.nationalPhoneNumber,
      rating: place.rating,
      reviewCount: place.userRatingCount,
      reviews,
      photos,
      hours: place.regularOpeningHours?.weekdayDescriptions,
      mapsUri: place.googleMapsUri,
      closedPermanently: place.businessStatus === "CLOSED_PERMANENTLY",
    };
  } catch (err) {
    console.error(`[mockup] Place Details failed for ${placeId}:`, err instanceof Error ? err.message : err);
    return null;
  }
};

const FAILURE_TTL_MS = 30 * 1000;

export const getPlace = (placeId: string): Promise<PlaceData | null> => {
  const now = Date.now();
  const hit = cache.get(placeId);
  if (hit && now - hit.at < TTL_MS) return hit.value;

  if (cache.size >= MAX_ENTRIES) {
    for (const [k, v] of cache) if (now - v.at >= TTL_MS) cache.delete(k);
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!);
  }

  const entry = { at: now, value: load(placeId) };
  cache.set(placeId, entry);
  // A failure is kept only briefly, so a Google blip doesn't stick for 10 minutes.
  entry.value.then((v) => {
    if (v === null) entry.at = Date.now() - TTL_MS + FAILURE_TTL_MS;
  });
  return entry.value;
};

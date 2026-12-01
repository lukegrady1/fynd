/**
 * Pure helpers shared by the page and scripts/build-mockups.ts. No `@/`
 * imports and no server-only: the script runs this under tsx, outside Next.
 */

/** Words that stay in caps when an ALL CAPS name is title-cased. */
const KEEP_CAPS = new Set([
  "HVAC",
  "AC",
  "LLC",
  "USA",
  "US",
  "DMV",
  "NYC",
  "EV",
  "HVACR",
  "JR",
  "SR",
]);

const SMALL_WORDS = new Set(["and", "of", "the", "for", "in", "on", "at", "to", "by", "or", "a"]);

const ROMAN = /^(?=[IVXLC]+$)C{0,3}(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

const isAllCaps = (s: string) => /[A-Z]/.test(s) && !/[a-z]/.test(s);

/** Common two-letter words that are NOT initials. Every other two-letter token is ("CR", "HP", "PA"). */
const TWO_LETTER_WORDS = new Set(["of", "or", "to", "in", "on", "at", "by", "my", "go", "do", "up", "so", "no", "me", "we", "us", "it", "is", "an", "as", "be"]);

/** One run of letters/digits inside a word, cased on its own. */
const casePiece = (piece: string, first: boolean): string => {
  if (!piece) return piece;
  if (KEEP_CAPS.has(piece)) return piece;
  if (piece.length > 1 && ROMAN.test(piece)) return piece;
  if (/\d/.test(piece) && /[A-Z]/.test(piece)) return piece; // GM2, V3, K2
  if (piece.length === 1) return piece; // initials: "C M King", "R.F."
  if (!/[AEIOUY]/.test(piece)) return piece; // JMC, MSR, WG, BMCC
  const lower = piece.toLowerCase();
  if (piece.length === 2 && !TWO_LETTER_WORDS.has(lower)) return piece; // CR, HP, PA, NV
  if (!first && SMALL_WORDS.has(lower)) return lower;
  return lower[0].toUpperCase() + lower.slice(1);
};

/**
 * "JM-ELECTRIC" -> "JM-Electric", "K.ROWE" -> "K.Rowe", "PLUMBING/HVAC" ->
 * "Plumbing/HVAC", "SAM'S" -> "Sam's", "A/C" and "A&B" stay as they are.
 */
const titleWord = (word: string, first: boolean): string => {
  const parts = word.split(/([^A-Za-z0-9'’]+)/);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // separator
      const [stem, ...rest] = part.split(/(['’])/);
      return casePiece(stem, first && i === 0) + rest.map((r) => r.toLowerCase()).join("");
    })
    .join("");
};

/** Removes a trailing ", LLC", " Inc.", "LLC." and the like, for display. */
export const stripEntitySuffix = (name: string): string => {
  let out = name.trim();
  for (let i = 0; i < 2; i++) {
    out = out.replace(/[,\s]+(l\.?l\.?c\.?|inc\.?|incorporated)$/i, "").trim();
  }
  return out.replace(/[,\s]+$/, "");
};

export const cleanBusinessName = (raw: string): string => {
  const trimmed = raw.replace(/\s+/g, " ").trim();
  const cased = isAllCaps(trimmed)
    ? trimmed
        .split(" ")
        .map((w, i) => titleWord(w, i === 0))
        .join(" ")
    : trimmed;
  const stripped = stripEntitySuffix(cased);
  // "100% LLC" keeps its LLC: without it there is no name left.
  return /[A-Za-z]{2}/.test(stripped) ? stripped : cased;
};

export const kebab = (s: string): string =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** +19043033981 -> (904) 303-3981. Anything else is returned unchanged. */
export const formatPhone = (e164: string): string => {
  const m = e164.replace(/[^\d+]/g, "").match(/^\+?1?(\d{3})(\d{3})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
};

/** FNV-1a, so the copy variant is stable for a slug across runs. */
export const hashString = (s: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

export const variantFor = (slug: string): number => hashString(slug) % 3;

/** Fills {name}, {city}, {state}, {phone} in a copy template. */
export const fill = (template: string, fields: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => fields[key] ?? whole);

/** Above this, a name is treated as keyword-stuffed and trimmed for display. */
const LONG_NAME = 30;

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", DE: "Delaware", FL: "Florida", GA: "Georgia", MD: "Maryland", NC: "North Carolina",
  NJ: "New Jersey", NY: "New York", PA: "Pennsylvania", SC: "South Carolina", VA: "Virginia",
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Words a business name can't end on once a tail is cut off. */
const DANGLING = /[\s,&+/-]+(and|or|of|the|for|in|&)?[\s,&+/-]*$/i;

/**
 * The name the mockup shows, for GBP names stuffed with keywords (Luke,
 * Dec 1, 2026: "trim the names for those long ones at the | and other
 * separators"). Names of 30 characters or fewer are left alone. A longer one
 * is cut at the first separator (" | ", " - ", ": "), at an LLC/Inc. in the
 * middle of it, or at a comma; then a trailing city or state is dropped. A
 * cut is only kept if it leaves at least two words, so a short real name is
 * never reduced to one word.
 *
 *   "Majestic Drain Solutions LLC | Plumbing and Drain Services…" -> "Majestic Drain Solutions"
 *   "Jim Tech Heating and Air, Inc. brings 30 years of experience…" -> "Jim Tech Heating and Air"
 *   "Michaels' Plumbing - Licensed and Insured company st Augustine" -> "Michaels' Plumbing"
 */
export const shortenBusinessName = (name: string, city = "", state = ""): string => {
  let out = name
    .replace(/[\p{Extended_Pictographic}️‍]+/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  if (out.length <= LONG_NAME) return out;

  const words = (s: string) => s.trim().split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  const keep = (s: string) => {
    const t = s.replace(DANGLING, "").trim();
    return words(t) >= 2 ? t : null;
  };

  const hasCity = (s: string) => Boolean(city) && s.toLowerCase().includes(city.toLowerCase());

  // Each cut: where it splits, and whether to keep the part after instead.
  const cuts: { re: RegExp; tail?: (head: string, rest: string) => boolean }[] = [
    { re: /\s*\|+\s*/ }, // "A | B", "A || B"
    // "A - B". "AC Repair Gainesville - Eddy's HVAC": a head that is keywords
    // plus the city is the SEO part, so the brand after the dash wins.
    { re: /\s+[-–—]+\s+/, tail: (head, rest) => hasCity(head) && !hasCity(rest) },
    { re: /\s*:\s+/ }, // "A: B"
    { re: /[,\s]+(?:L\.?L\.?C\.?|Inc\.?|Incorporated|Corp\.?)(?=[\s,]|$)/i }, // "A LLC B", "A, Inc. brings…"
    { re: /\s+in\s+(?=[A-Z])/ }, // "Greg Electric in Philadelphia, Delaware…"
    // A comma only when what follows reads as a sentence ("DD HVAC, hvac techs
    // you can trust"); "Heating, Air Conditioning & Plumbing" is part of the name.
    { re: /\s*,\s+(?=[a-z])/ },
  ];
  for (const { re, tail } of cuts) {
    if (out.length <= LONG_NAME) break;
    const m = out.match(re);
    if (m?.index === undefined || m.index === 0) continue;
    const head = out.slice(0, m.index);
    const rest = out.slice(m.index + m[0].length);
    const pick = tail?.(head, rest) ? keep(rest) : keep(head);
    if (pick) out = pick;
  }

  // "…, NJ 07513" and a dangling "Co".
  if (out.length > LONG_NAME) {
    out = out.replace(/[,\s]+[A-Z]{2}\s+\d{5}(-\d{4})?\s*$/, "").replace(/[,\s]+Co\.?$/i, "").trim();
  }

  // "… Service Wilmington, NC", "… Roanoke virginia": the place is on the page already.
  if (out.length > LONG_NAME && city) {
    const place = [city, state, STATE_NAMES[state] ?? ""].filter(Boolean).map(escapeRe).join("|");
    const tail = new RegExp(`(?:[\\s,]+(?:${place}))+\\s*$`, "i");
    const head = keep(out.replace(tail, ""));
    if (head) out = head;
  }

  return stripEntitySuffix(out) || out;
};

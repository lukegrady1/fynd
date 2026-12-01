import type { MockupView } from "./view";

/**
 * Every inner page's H1, which is also its title tag (with " | name"). Each
 * one leads with what someone would search, trade or service, then the
 * place: "Drain Cleaning in Raleigh, NC", not "Drain cleaning".
 */

const LOWER = new Set(["and", "or", "of", "the", "for", "in", "on", "at", "to", "a", "an"]);

/** "Toilet & faucet repair" -> "Toilet & Faucet Repair". Leaves "AC", "EV" alone. */
export const titleCase = (s: string) =>
  s
    .split(" ")
    .map((w, i) => (i > 0 && LOWER.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

export type MockupPage = "our-work" | "services" | "about" | "service-areas" | "reviews" | "contact";

export const pageHeading = (v: MockupView, page: MockupPage): string => {
  const { m, t } = v;
  const place = `${m.city}, ${m.state}`;
  switch (page) {
    case "our-work":
      return `Our ${t.serviceNoun} Work in ${place}`;
    case "services":
      return `${t.serviceNoun} Services in ${place}`;
    case "about":
      return `About ${m.businessName} in ${place}`;
    case "service-areas":
      return `${t.serviceNoun} Service Areas Near ${place}`;
    case "reviews":
      return `${m.businessName} Reviews`;
    case "contact":
      return `Contact ${m.businessName} in ${place}`;
  }
};

export const serviceHeading = (v: MockupView, serviceName: string) =>
  `${titleCase(serviceName)} in ${v.m.city}, ${v.m.state}`;

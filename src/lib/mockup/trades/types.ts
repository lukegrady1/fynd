import type { LucideIcon } from "lucide-react";

/**
 * One trade's copy and look. Every line is a template with {name}, {city},
 * {state} and {phone}, and must be true of ANY business in the trade: no
 * licenses, years, response times, guarantees, prices or awards. Anything
 * like that would be a claim we made up on the business's behalf.
 */
export type TradeConfig = {
  /** "plumber" — reads in "Need a plumber in Raleigh?" */
  label: string;
  /** "Plumbing", "HVAC", "Electrical" — reads in "Plumbing Services in Raleigh, NC". */
  serviceNoun: string;
  /** "Plumbing" — the title-tag noun. */
  title: string;
  /** Buttons and fills. */
  accentColor: string;
  /** Text and icons on top of the accent fill. */
  accentInk: string;
  /** The accent as small text on white (passes AA where accentColor does not). */
  accentText: string;
  /** The accent as text and lines on the dark nav and footer. */
  accentOnDark: string;
  /** Darker shade for hover and gradients. */
  accentDeep: string;
  /**
   * The home page H1. Each variant carries the search phrase, the trade and
   * the city and state ("Plumber in Raleigh, NC"), because that is what the
   * real site would need to rank for. The persuasion is in the subhead.
   */
  heroHeadlines: [string, string, string];
  heroSubheads: [string, string, string];
  aboutHeadings: [string, string, string];
  aboutParagraphs: [string, string, string];
  servicesIntro: [string, string, string];
  services: { name: string; blurb: string; icon: LucideIcon }[];
  faq: { q: string; a: string }[];
  /**
   * Fallback photos in public/mockup-stock/<trade>/, used only when the
   * business has fewer than 3 Google photos, and only behind the hero and
   * the About section. Never in the "Our work" gallery: a stock photo there
   * would pass as the business's own job.
   */
  stockPhotos: string[];
};

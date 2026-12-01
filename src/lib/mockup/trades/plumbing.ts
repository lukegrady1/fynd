import { Bath, Droplets, Flame, Siren, Toilet, Waves, Wrench } from "lucide-react";
import type { TradeConfig } from "./types";

export const plumbing: TradeConfig = {
  label: "plumber",
  serviceNoun: "Plumbing",
  title: "Plumbing",
  accentColor: "#0B63CE",
  accentInk: "#FFFFFF",
  accentText: "#0B63CE",
  accentDeep: "#07468F",
  accentOnDark: "#5EA2F5",
  heroHeadlines: [
    "Plumber in {city}, {state}",
    "{city}, {state} Plumbing Services",
    "Plumbing Repair & Installation in {city}, {state}",
  ],
  heroSubheads: [
    "{name} handles repairs and installs for homes and businesses across {city}, {state}. Call or request a free quote.",
    "From a dripping faucet to a new water heater, {name} is here for {city} homeowners. Tell us what's going on and we'll get back to you.",
    "Plumbing repair, replacement and installation in {city}, {state}. Call {phone} or send us a quick request.",
  ],
  aboutHeadings: [
    "About {name}",
    "A local plumber in {city}",
    "Meet {name}",
  ],
  aboutParagraphs: [
    "{name} is a plumbing company serving {city}, {state} and the surrounding area. Whether it's a stubborn clog, a leak under the sink or a water heater that's given out, give us a call and we'll talk you through it.",
    "When something goes wrong with your plumbing, you want someone local who picks up the phone. {name} works with homeowners and businesses around {city} on repairs, replacements and new installs.",
    "Plumbing problems rarely wait for a good time. {name} helps {city} customers with everything from drains and fixtures to water heaters and sewer lines. Reach us at {phone} to talk about your job.",
  ],
  servicesIntro: [
    "What we can help with",
    "Plumbing services",
    "How we can help",
  ],
  services: [
    { name: "Drain cleaning", blurb: "Slow sinks, backed-up tubs and clogged main lines.", icon: Waves },
    { name: "Water heaters", blurb: "Repair and replacement for tank and tankless units.", icon: Flame },
    { name: "Leak repair", blurb: "Dripping pipes, hidden leaks and water where it shouldn't be.", icon: Droplets },
    { name: "Toilet & faucet repair", blurb: "Running toilets, leaky faucets and new fixtures.", icon: Toilet },
    { name: "Sewer lines", blurb: "Inspection, repair and replacement of sewer lines.", icon: Wrench },
    { name: "Repiping", blurb: "Replacing old or failing supply lines.", icon: Bath },
    { name: "Emergency plumbing", blurb: "Burst pipe or no water? Call to check availability.", icon: Siren },
  ],
  faq: [
    {
      q: "Do you offer emergency service?",
      a: "Call us at {phone} to check availability. If you have water where it shouldn't be, shut off your main valve while you wait.",
    },
    {
      q: "What areas do you serve?",
      a: "We work in {city}, {state} and the surrounding areas. Call {phone} to confirm we cover your address.",
    },
    {
      q: "How do I get a quote?",
      a: "Fill out the quote form on this page or call {phone}. Tell us what's going on and we'll follow up.",
    },
    {
      q: "Do you work on water heaters?",
      a: "Yes, water heaters are one of the services we cover. Call {phone} with the make and model if you have it handy.",
    },
    {
      q: "Do you work with businesses as well as homes?",
      a: "Get in touch at {phone} and tell us about the property. We'll let you know how we can help.",
    },
  ],
  // Pexels (free license, no attribution needed), Dec 1, 2026. Hero and About only, never the gallery.
  stockPhotos: [1, 2, 3, 4, 5, 6].map((n) => `/mockup-stock/plumbing/${n}.webp`),
};

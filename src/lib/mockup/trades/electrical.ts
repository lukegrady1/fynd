import { BatteryCharging, Cable, CircuitBoard, Fan, Lightbulb, Plug, Power, Search } from "lucide-react";
import type { TradeConfig } from "./types";

export const electrical: TradeConfig = {
  label: "electrician",
  serviceNoun: "Electrical",
  title: "Electrician",
  accentColor: "#F2B705",
  accentInk: "#111827",
  accentText: "#8A6100",
  accentDeep: "#B88700",
  accentOnDark: "#F2B705",
  heroHeadlines: [
    "Electrician in {city}, {state}",
    "{city}, {state} Electrical Services",
    "Electrical Repair & Installation in {city}, {state}",
  ],
  heroSubheads: [
    "{name} handles electrical repairs, upgrades and installs for homes and businesses across {city}, {state}. Call or request a free quote.",
    "From a dead outlet to a new panel, {name} is here for {city} homeowners. Tell us what's going on and we'll get back to you.",
    "Electrical repair, upgrades and installation in {city}, {state}. Call {phone} or send us a quick request.",
  ],
  aboutHeadings: [
    "About {name}",
    "A local electrician in {city}",
    "Meet {name}",
  ],
  aboutParagraphs: [
    "{name} is an electrical contractor serving {city}, {state} and the surrounding area. Whether it's a breaker that keeps tripping, new lighting or a panel upgrade, give us a call and we'll talk you through it.",
    "Electrical problems are not a DIY job. {name} works with homeowners and businesses around {city} on repairs, upgrades and new installs.",
    "From outlets and lighting to panels and EV chargers, {name} helps {city} customers with the electrical work their home or business needs. Reach us at {phone} to talk about your job.",
  ],
  servicesIntro: [
    "What we can help with",
    "Electrical services",
    "How we can help",
  ],
  services: [
    { name: "Panel upgrades", blurb: "Replacing or upgrading your electrical panel.", icon: CircuitBoard },
    { name: "Outlets & switches", blurb: "Dead outlets, new circuits and switch replacement.", icon: Plug },
    { name: "Lighting", blurb: "Indoor, outdoor and recessed lighting installs.", icon: Lightbulb },
    { name: "EV chargers", blurb: "Home charger installation for electric vehicles.", icon: BatteryCharging },
    { name: "Generators", blurb: "Backup power installation and hookups.", icon: Power },
    { name: "Rewiring", blurb: "Updating old or unsafe wiring.", icon: Cable },
    { name: "Troubleshooting", blurb: "Tripping breakers, flickering lights and mystery problems.", icon: Search },
    { name: "Ceiling fans", blurb: "Fan installation and replacement.", icon: Fan },
  ],
  faq: [
    {
      q: "Do you offer emergency service?",
      a: "Call us at {phone} to check availability. If you smell burning or see sparks, turn off the breaker and keep clear.",
    },
    {
      q: "What areas do you serve?",
      a: "We work in {city}, {state} and the surrounding areas. Call {phone} to confirm we cover your address.",
    },
    {
      q: "How do I get a quote?",
      a: "Fill out the quote form on this page or call {phone}. Tell us about the job and we'll follow up.",
    },
    {
      q: "Can you install an EV charger at my home?",
      a: "EV chargers are one of the services we cover. Call {phone} and tell us about your panel and where you park.",
    },
    {
      q: "Do you work with businesses as well as homes?",
      a: "Get in touch at {phone} and tell us about the property. We'll let you know how we can help.",
    },
  ],
  // Pexels (free license, no attribution needed), Dec 1, 2026. Hero and About only, never the gallery.
  stockPhotos: [1, 2, 3, 4, 5, 6].map((n) => `/mockup-stock/electrical/${n}.webp`),
};

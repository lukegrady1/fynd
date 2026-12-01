import { AirVent, CalendarCheck, Fan, Heater, Snowflake, ThermometerSun, Wind } from "lucide-react";
import type { TradeConfig } from "./types";

export const hvac: TradeConfig = {
  label: "HVAC contractor",
  serviceNoun: "HVAC",
  title: "Heating & Air",
  accentColor: "#C2410C",
  accentInk: "#FFFFFF",
  accentText: "#C2410C",
  accentDeep: "#8A2E08",
  accentOnDark: "#FB923C",
  heroHeadlines: [
    "HVAC Contractor in {city}, {state}",
    "{city}, {state} Heating & Air Conditioning",
    "AC & Heating Repair in {city}, {state}",
  ],
  heroSubheads: [
    "{name} repairs, installs and maintains heating and air conditioning systems across {city}, {state}. Call or request a free quote.",
    "AC out? Furnace acting up? {name} helps homeowners around {city} get back to comfortable. Tell us what's going on.",
    "Heating, cooling and indoor air in {city}, {state}. Call {phone} or send us a quick request.",
  ],
  aboutHeadings: [
    "About {name}",
    "Local heating & air in {city}",
    "Meet {name}",
  ],
  aboutParagraphs: [
    "{name} is a heating and air conditioning company serving {city}, {state} and the surrounding area. Whether your AC is blowing warm air or your furnace won't kick on, give us a call and we'll talk you through it.",
    "When your system stops working, you want someone local who picks up the phone. {name} works with homeowners and businesses around {city} on repairs, replacements and seasonal maintenance.",
    "Comfort at home comes down to a system that works. {name} helps {city} customers with air conditioning, heating, heat pumps and ductwork. Reach us at {phone} to talk about your system.",
  ],
  servicesIntro: [
    "What we can help with",
    "Heating & cooling services",
    "How we can help",
  ],
  services: [
    { name: "AC repair", blurb: "Warm air, strange noises or a system that won't turn on.", icon: Snowflake },
    { name: "AC installation", blurb: "Replacing an old unit or adding a new system.", icon: AirVent },
    { name: "Furnace repair", blurb: "No heat, short cycling or a furnace that won't light.", icon: Heater },
    { name: "Heat pumps", blurb: "Repair and installation for heat pump systems.", icon: ThermometerSun },
    { name: "Maintenance plans", blurb: "Seasonal tune-ups to keep your system running.", icon: CalendarCheck },
    { name: "Ductwork", blurb: "Duct repair, sealing and replacement.", icon: Wind },
    { name: "Indoor air quality", blurb: "Filters, purifiers and humidity control.", icon: Fan },
  ],
  faq: [
    {
      q: "Do you offer emergency service?",
      a: "Call us at {phone} to check availability.",
    },
    {
      q: "What areas do you serve?",
      a: "We work in {city}, {state} and the surrounding areas. Call {phone} to confirm we cover your address.",
    },
    {
      q: "How do I get a quote on a new system?",
      a: "Fill out the quote form on this page or call {phone}. Tell us about your home and your current system and we'll follow up.",
    },
    {
      q: "How often should my system be serviced?",
      a: "Many homeowners have their system checked before the cooling season and again before the heating season. Call {phone} to set up a visit.",
    },
    {
      q: "Do you work on heat pumps?",
      a: "Yes, heat pumps are one of the services we cover. Call {phone} and tell us what you're seeing.",
    },
  ],
  // Pexels (free license, no attribution needed), Dec 1, 2026. Hero and About only, never the gallery.
  stockPhotos: [1, 2, 3, 4, 5, 6].map((n) => `/mockup-stock/hvac/${n}.webp`),
};

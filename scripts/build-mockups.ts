/**
 * Turns the scraped Google Maps lead sheet into one mockup record per business.
 *
 *   npx tsx scripts/build-mockups.ts [path/to/leads.csv]
 *
 * Reads data/leads.csv, writes data/mockups/<slug>.json (one per place, kept
 * stable across runs by place_id) and out/ghl-import.csv for GoHighLevel, then
 * prints a summary. Rules are MOCKUP_BUILD.md § "Lead import".
 *
 * SITE_URL sets the host in mockup_url (default https://fynnd.co).
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cleanBusinessName, formatPhone, kebab, shortenBusinessName, variantFor } from "../src/lib/mockup/format";
import type { Mockup, Trade } from "../src/lib/mockup/types";

const ROOT = resolve(__dirname, "..");
const CSV_PATH = resolve(process.argv[2] ?? join(ROOT, "data", "leads.csv"));
const MOCKUP_DIR = join(ROOT, "data", "mockups");
const OUT_DIR = join(ROOT, "out");
const SITE_URL = (process.env.SITE_URL ?? "https://fynnd.co").replace(/\/+$/, "");

const SKIP_CATEGORIES = new Set([
  "Store",
  "Car repair and maintenance service",
  "Manufacturer",
  "Association / Organization",
]);

const SEARCH_RE = /^(plumber|electrician|hvac contractor)\s+(.+)\s+([A-Z]{2})$/;

const SEARCH_TRADE: Record<string, Trade> = {
  plumber: "plumbing",
  electrician: "electrical",
  "hvac contractor": "hvac",
};

// ---------------------------------------------------------------------------
// CSV (RFC 4180: quoted fields, doubled quotes, newlines inside quotes, BOM)

const parseCsv = (text: string): string[][] => {
  const src = text.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
};

const csvCell = (v: string | number | undefined) => {
  const s = v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// ---------------------------------------------------------------------------
// Rules

/** Trades the business NAME names. "air" is a whole word so "Repair" and "Fairfax" don't count. */
const tradesInName = (name: string): Set<Trade> => {
  const n = name.toLowerCase();
  const found = new Set<Trade>();
  if (n.includes("plumb")) found.add("plumbing");
  if (/\bhvac\b|heating|\bair\b|cooling|furnace/.test(n)) found.add("hvac");
  if (n.includes("electric")) found.add("electrical");
  return found;
};

/**
 * The trade comes from `search`; the name overrides it only when it clearly
 * names one different trade and not the searched one ("Smith Plumbing" found
 * under "electrician"). A name that names both, or several, keeps the search.
 */
const pickTrade = (searchTrade: Trade, name: string): { trade: Trade; overridden: boolean } => {
  const named = tradesInName(name);
  if (named.size === 1 && !named.has(searchTrade)) return { trade: [...named][0], overridden: true };
  return { trade: searchTrade, overridden: false };
};

const parseLatLng = (mapsUrl: string): { lat?: number; lng?: number } => {
  const m = mapsUrl.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (!m) return {};
  return { lat: Number(m[1]), lng: Number(m[2]) };
};

const num = (v: string): number | undefined => {
  const t = v.trim();
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
};

// ---------------------------------------------------------------------------

const main = () => {
  const rows = parseCsv(readFileSync(CSV_PATH, "utf8"));
  const header = rows[0].map((h) => h.trim());
  const col = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`Column "${name}" missing from ${CSV_PATH}. Header: ${header.join(", ")}`);
    return i;
  };
  const C = {
    name: col("name"),
    category: col("category"),
    phone: col("phone"),
    rating: col("rating"),
    reviewCount: col("review_count"),
    placeId: col("place_id"),
    mapsUrl: col("maps_url"),
    search: col("search"),
    // Optional: the business's own GBP services, if the export has them.
    services: header.indexOf("services"),
  };

  // Existing records, by place_id, so slugs and createdAt survive a re-run.
  mkdirSync(MOCKUP_DIR, { recursive: true });
  const existing = new Map<string, Mockup>();
  for (const f of readdirSync(MOCKUP_DIR)) {
    if (!f.endsWith(".json")) continue;
    const m = JSON.parse(readFileSync(join(MOCKUP_DIR, f), "utf8")) as Mockup;
    existing.set(m.placeId, m);
  }
  const usedSlugs = new Set([...existing.values()].map((m) => m.slug));

  const skipped: { name: string; reason: string }[] = [];
  const overrides: string[] = [];
  const trimmed: string[] = [];
  const fullNames = new Map<string, string>();
  const seenPlaces = new Set<string>();
  const records: Mockup[] = [];
  let created = 0;
  let updated = 0;

  for (const r of rows.slice(1)) {
    const get = (i: number) => (r[i] ?? "").trim();
    const rawName = get(C.name);
    const category = get(C.category);
    const placeId = get(C.placeId);
    const search = get(C.search);

    if (SKIP_CATEGORIES.has(category)) {
      skipped.push({ name: rawName, reason: `category "${category}"` });
      continue;
    }
    if (!placeId) {
      skipped.push({ name: rawName, reason: "no place_id" });
      continue;
    }
    if (seenPlaces.has(placeId)) {
      skipped.push({ name: rawName, reason: `duplicate place_id ${placeId}` });
      continue;
    }
    const sm = search.match(SEARCH_RE);
    if (!sm) {
      skipped.push({ name: rawName, reason: `unparseable search "${search}"` });
      continue;
    }
    const phoneE164 = get(C.phone);
    if (!/^\+1\d{10}$/.test(phoneE164)) {
      skipped.push({ name: rawName, reason: `phone not E.164 "${phoneE164}"` });
      continue;
    }
    seenPlaces.add(placeId);

    const [, searchPrefix, city, state] = sm;
    // The full GBP name goes to GHL; the site shows it trimmed of keyword
    // stuffing ("Majestic Drain Solutions LLC | Plumbing and Drain…").
    const fullName = cleanBusinessName(rawName);
    const businessName = shortenBusinessName(fullName, city, state);
    if (businessName !== fullName) trimmed.push(`${fullName}  ->  ${businessName}`);
    fullNames.set(placeId, fullName);
    const { trade, overridden } = pickTrade(SEARCH_TRADE[searchPrefix], rawName);
    if (overridden) overrides.push(`${businessName}: ${SEARCH_TRADE[searchPrefix]} -> ${trade}`);

    const prior = existing.get(placeId);
    let slug = prior?.slug;
    if (!slug) {
      const base = [kebab(businessName), kebab(city)].filter(Boolean).join("-") || kebab(placeId);
      slug = base;
      for (let n = 2; usedSlugs.has(slug); n++) slug = `${base}-${n}`;
      usedSlugs.add(slug);
    }

    const record: Mockup = {
      slug,
      placeId,
      trade,
      businessName,
      phone: formatPhone(phoneE164),
      phoneE164,
      city,
      state,
      ...parseLatLng(get(C.mapsUrl)),
      ...(C.services >= 0 && get(C.services)
        ? {
            services: [
              ...new Set(
                get(C.services)
                  .split(/[;|\n]/)
                  .map((x) => x.trim())
                  .filter(Boolean),
              ),
            ].slice(0, 12),
          }
        : {}),
      csvRating: num(get(C.rating)),
      csvReviewCount: num(get(C.reviewCount)),
      variant: variantFor(slug),
      createdAt: prior?.createdAt ?? new Date().toISOString(),
    };
    if (record.csvRating === undefined) delete record.csvRating;
    if (record.csvReviewCount === undefined) delete record.csvReviewCount;

    const json = JSON.stringify(record, null, 2) + "\n";
    const path = join(MOCKUP_DIR, `${slug}.json`);
    if (prior) {
      if (readFileSync(join(MOCKUP_DIR, `${prior.slug}.json`), "utf8") !== json) {
        writeFileSync(path, json);
        updated++;
      }
    } else {
      writeFileSync(path, json);
      created++;
    }
    records.push(record);
  }

  // GHL export: one row per phone, the place with more reviews wins.
  const byPhone = new Map<string, Mockup>();
  const dropped: string[] = [];
  for (const m of records) {
    const other = byPhone.get(m.phoneE164);
    if (!other) {
      byPhone.set(m.phoneE164, m);
      continue;
    }
    const [keep, drop] = (m.csvReviewCount ?? 0) > (other.csvReviewCount ?? 0) ? [m, other] : [other, m];
    byPhone.set(m.phoneE164, keep);
    dropped.push(
      `${m.phoneE164}: kept ${keep.slug} (${keep.csvReviewCount ?? 0} reviews), dropped ${drop.slug} (${drop.csvReviewCount ?? 0})`,
    );
  }

  const urlFor = (m: Mockup) => `${SITE_URL}/mockup/${m.slug}`;
  mkdirSync(OUT_DIR, { recursive: true });
  const lines = [
    ["phone", "company_name", "city", "state", "trade", "place_id", "mockup_url"].join(","),
    ...[...byPhone.values()].map((m) =>
      [m.phoneE164, fullNames.get(m.placeId) ?? m.businessName, m.city, m.state, m.trade, m.placeId, urlFor(m)].map(csvCell).join(","),
    ),
  ];
  writeFileSync(join(OUT_DIR, "ghl-import.csv"), lines.join("\n") + "\n");

  // ---- Summary ------------------------------------------------------------
  const tally = (key: (m: Mockup) => string) => {
    const t = new Map<string, number>();
    for (const m of records) t.set(key(m), (t.get(key(m)) ?? 0) + 1);
    return [...t.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ");
  };

  console.log(`\nRead ${rows.length - 1} rows from ${CSV_PATH}`);
  console.log(`Mockups: ${records.length} (${created} new, ${updated} updated, ${records.length - created - updated} unchanged)`);
  console.log(`By trade: ${tally((m) => m.trade)}`);
  console.log(`By state: ${tally((m) => m.state)}`);
  console.log(`Cities: ${new Set(records.map((m) => `${m.city}, ${m.state}`)).size}`);

  console.log(`\nSkipped ${skipped.length}:`);
  for (const s of skipped) console.log(`  - ${s.name} (${s.reason})`);

  console.log(`\nTrade overridden by name (${overrides.length}):`);
  for (const o of overrides) console.log(`  - ${o}`);

  console.log(`\nLong names trimmed for display (${trimmed.length}; GHL keeps the full name):`);
  for (const t of trimmed) console.log(`  - ${t}`);

  console.log(`\nDuplicate phones dropped from the GHL export (${dropped.length}):`);
  for (const d of dropped) console.log(`  - ${d}`);

  console.log(`\nWrote out/ghl-import.csv: ${byPhone.size} contacts, mockup_url host ${SITE_URL}`);

  const samples: Mockup[] = [];
  for (const trade of ["plumbing", "hvac", "electrical"] as Trade[]) {
    const ofTrade = records.filter((m) => m.trade === trade);
    const big = [...ofTrade].sort((a, b) => (b.csvReviewCount ?? 0) - (a.csvReviewCount ?? 0))[0];
    const few = ofTrade.find((m) => (m.csvReviewCount ?? 0) < 3);
    for (const m of [big, few]) if (m) samples.push(m);
  }
  console.log(`\nOpen these first:`);
  for (const m of samples) {
    console.log(`  ${m.trade.padEnd(10)} ${String(m.csvReviewCount ?? 0).padStart(4)} reviews  ${urlFor(m)}`);
  }
  console.log("");
};

main();

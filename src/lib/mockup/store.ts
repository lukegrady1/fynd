import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Mockup } from "./types";

/**
 * Reads data/mockups/<slug>.json, written by scripts/build-mockups.ts.
 *
 * The files are read from disk at request time, so next.config.ts lists them
 * in `outputFileTracingIncludes` for the two mockup routes: without that the
 * deployed function has no data/ folder and every mockup 404s.
 */
const DIR = join(process.cwd(), "data", "mockups");

export const getMockup = async (slug: string): Promise<Mockup | null> => {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  try {
    const raw = await readFile(join(DIR, `${slug}.json`), "utf8");
    return JSON.parse(raw) as Mockup;
  } catch {
    return null;
  }
};

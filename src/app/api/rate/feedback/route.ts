import { NextResponse } from "next/server";
import { z } from "zod";

import { findRatingPage } from "@/content/rating-pages";
import { deliverFeedback } from "@/lib/rating-feedback";

/**
 * POST /api/rate/feedback — the private form on /rate/<slug>.
 *
 * Emails the feedback to the client (`deliverFeedback`). A failure answers
 * 502 so the page says "didn't send, try again" instead of thanking
 * someone whose complaint went nowhere.
 */
export const runtime = "nodejs";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null);

const body = z.object({
  slug: z.string().max(80),
  rating: z.number().int().min(1).max(4),
  message: z.string().trim().min(1).max(3000),
  name: optional(80),
  contact: optional(120),
  website: z.string().nullish(),
});

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const { slug, website, ...feedback } = parsed.data;
  // Honeypot filled: a bot. Answer as if it worked and send nothing.
  if (website) return NextResponse.json({ ok: true });

  const page = findRatingPage(slug);
  if (!page) return NextResponse.json({ error: "not found" }, { status: 404 });

  const result = await deliverFeedback(page, feedback);
  if (result.status === "ok") return NextResponse.json({ ok: true });

  console.error(
    "[rate] feedback not delivered for",
    slug,
    result.status === "failed" ? result.reason : result.missing,
  );
  return NextResponse.json({ error: "not delivered" }, { status: 502 });
}

import { NextResponse } from "next/server";
import { z } from "zod";

import { growth } from "@/content/copy";
import { recordGrowthLead } from "@/lib/ghl-contacts";
import { phoneSchema } from "@/lib/params";

/**
 * POST /api/growth/lead — the /growth card's details step.
 *
 * Writes the lead to GHL, then the page sends them on to /demo with the
 * calendar prefilled. A GHL failure is logged and answered 502, but the
 * page still forwards to the calendar: the person is mid-booking, and
 * the booking itself captures their details.
 */
export const runtime = "nodejs";

const body = z.object({
  firstName: z.string().trim().min(1).max(60),
  phone: phoneSchema,
  businessName: z.string().trim().min(1).max(120),
  revenue: z.enum(growth.quiz.revenue.options),
});

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { firstName, phone, businessName, revenue } = parsed.data;
  const result = await recordGrowthLead({
    firstName,
    phone,
    businessName,
    revenue,
  });

  if (result.status === "ok") return NextResponse.json({ ok: true });
  console.error("[growth] lead not recorded:", result.status === "failed" ? result.reason : result.missing);
  return NextResponse.json({ error: "not recorded" }, { status: 502 });
}

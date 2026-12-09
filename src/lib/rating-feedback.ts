import "server-only";

import { colors } from "./brand";
import { ratingCopy, type RatingPage } from "@/content/rating-pages";

/**
 * Delivers private feedback from a /rate/<slug> page to the client.
 *
 * Through GHL, like the onboarding email (`ghl-email.ts`): each address in
 * the page's `notifyEmails` is upserted as a contact in our location
 * (normally the client already is one), the feedback is emailed from
 * FYND_EMAIL_FROM as a conversation message, and a copy goes on the
 * contact as a note, so it is in their timeline even if mail fails.
 *
 * The reviewer is NOT made a contact: they are the client's customer, not
 * our lead. Their details travel only inside the email and the note.
 *
 * The upsert carries no `tags` on purpose: an upsert's tags replace the
 * contact's, and these are paying clients.
 */

const API = "https://services.leadconnectorhq.com";

export type Feedback = {
  rating: number;
  message: string;
  name: string | null;
  contact: string | null;
};

export type DeliverResult =
  | { status: "ok"; delivered: number }
  | { status: "unconfigured"; missing: string }
  | { status: "failed"; reason: string };

const call = async (token: string, version: string, path: string, body: unknown) => {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Version: version,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`${path} responded ${res.status}: ${detail.slice(0, 200)}`);
  }
  return res.json();
};

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const rows = (page: RatingPage, f: Feedback) => {
  const e = ratingCopy.email;
  return [
    [e.rating, `${"★".repeat(f.rating)}${"☆".repeat(5 - f.rating)} (${f.rating}/5)`],
    [e.name, f.name ?? e.none],
    [e.contact, f.contact ?? e.none],
    [e.message, f.message],
  ] as const;
};

const renderHtml = (page: RatingPage, f: Feedback) => {
  const e = ratingCopy.email;
  const body = rows(page, f)
    .map(
      ([k, v]) => `
      <tr>
        <td valign="top" style="padding:12px 0;border-top:1px solid ${colors.line};width:96px;font:600 13px/20px ${FONT};color:#5A6478;">${escape(k)}</td>
        <td valign="top" style="padding:12px 0 12px 16px;border-top:1px solid ${colors.line};font:500 15px/24px ${FONT};color:${colors.navy};white-space:pre-wrap;">${escape(v)}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
      <tr><td style="padding:0 0 6px;font:600 13px/20px ${FONT};color:#5A6478;">${escape(page.businessName)}</td></tr>
      <tr><td style="font:700 24px/30px ${FONT};color:${colors.navy};">${escape(e.heading)}</td></tr>
      <tr><td style="padding:12px 0 20px;font:500 15px/24px ${FONT};color:#5A6478;">${escape(e.intro)}</td></tr>
      <tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid ${colors.line};">${body}</table></td></tr>
      <tr><td style="padding:24px 0 0;font:400 13px/20px ${FONT};color:#5A6478;">Fynd · <a href="https://fynnd.co" style="color:#5A6478;">fynnd.co</a></td></tr>
    </table>
  </td></tr></table>
</body></html>`;
};

const renderNote = (page: RatingPage, f: Feedback) =>
  [
    `Private feedback from the rating page (fynnd.co/rate/${page.slug})`,
    "",
    ...rows(page, f).map(([k, v]) => `${k}: ${v}`),
  ].join("\n");

const parseFrom = (raw: string | undefined) => {
  const value = raw?.trim();
  if (!value) return null;
  const m = value.match(/^(.*?)\s*<([^>]+)>$/);
  return m ? { name: m[1].trim() || null, address: m[2].trim() } : { name: null, address: value };
};

export const deliverFeedback = async (page: RatingPage, f: Feedback): Promise<DeliverResult> => {
  const token = process.env.GHL_PIT;
  const locationId = process.env.GHL_LOCATION_ID;
  if (!token || !locationId) return { status: "unconfigured", missing: "GHL_PIT / GHL_LOCATION_ID" };

  const from = parseFrom(process.env.FYND_EMAIL_FROM);
  const subject = ratingCopy.email.subject(f.rating, f.name);
  const html = renderHtml(page, f);
  const note = renderNote(page, f);

  let delivered = 0;
  const errors: string[] = [];

  for (const email of page.notifyEmails) {
    try {
      const up = await call(token, "2021-07-28", "/contacts/upsert", { locationId, email });
      const contactId: string | undefined = up?.contact?.id;
      if (!contactId) throw new Error("upsert returned no contact id");

      // The note first: it is the copy that cannot bounce.
      try {
        await call(token, "2021-07-28", `/contacts/${contactId}/notes`, { body: note });
      } catch (error) {
        console.error("[rate] note not added:", error instanceof Error ? error.message : error);
      }

      await call(token, "2021-04-15", "/conversations/messages", {
        type: "Email",
        contactId,
        emailTo: email,
        subject,
        html,
        ...(from ? { emailFrom: from.address } : {}),
        ...(from?.name ? { fromName: from.name } : {}),
      });
      delivered++;
    } catch (error) {
      errors.push(`${email}: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  if (delivered === 0) return { status: "failed", reason: errors.join("; ") };
  if (errors.length) console.error("[rate] some recipients failed:", errors);
  return { status: "ok", delivered };
};

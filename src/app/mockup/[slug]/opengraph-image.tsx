import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getPlace } from "@/lib/mockup/places";
import { getMockup } from "@/lib/mockup/store";
import { tradeConfigs } from "@/lib/mockup/trades";

/**
 * The link preview a lead sees in iMessage when the mockup URL is texted:
 * their first Google photo, their name and "Your new website is ready 👀".
 * No photo (or Google is down): the trade's accent color instead.
 */

export const dynamic = "force-dynamic";
export const alt = "Your new website is ready";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Poppins Bold, the site's own face (OFL). next/og's built-in font has no
 * bold weight. Traced into the function by next.config.ts.
 */
const poppinsBold = readFile(join(process.cwd(), "src/lib/mockup/fonts/Poppins-Bold.ttf"));

/** Satori only decodes JPEG/PNG, so the photo is fetched here and inlined. */
const loadPhoto = async (url: string): Promise<string | null> => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3500), cache: "no-store" });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await getMockup(slug);
  const t = m ? tradeConfigs[m.trade] : tradeConfigs.plumbing;
  const place = m ? await getPlace(m.placeId) : null;
  const photoUrl = place?.photos[0]?.url;
  const photo = photoUrl ? await loadPhoto(photoUrl) : null;

  const name = m?.businessName ?? "Your business";
  const nameSize = name.length > 34 ? 60 : name.length > 22 ? 72 : 84;
  const onPhoto = Boolean(photo);
  const ink = onPhoto ? "#FFFFFF" : t.accentInk;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `linear-gradient(135deg, ${t.accentColor} 0%, ${t.accentDeep} 100%)`,
          fontFamily: "Poppins",
        }}
      >
        {photo && (
          <img
            src={photo}
            alt=""
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }}
          />
        )}
        {photo && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 1200,
              height: 630,
              display: "flex",
              background: "linear-gradient(180deg, rgba(11,19,43,0.1) 0%, rgba(11,19,43,0.6) 50%, rgba(11,19,43,0.95) 100%)",
            }}
          />
        )}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            width: "100%",
            height: "100%",
            padding: "64px 72px",
            color: ink,
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "12px 24px",
              borderRadius: 999,
              background: "#FFFFFF",
              color: "#0B132B",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            Your new website is ready 👀
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: nameSize, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            {name}
          </div>
          {m && (
            <div style={{ display: "flex", marginTop: 16, fontSize: 32, opacity: 0.85 }}>
              {`${t.title} · ${m.city}, ${m.state}`}
            </div>
          )}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Poppins", data: await poppinsBold, weight: 700, style: "normal" }],
      headers: { "X-Robots-Tag": "noindex, nofollow" },
    },
  );
}

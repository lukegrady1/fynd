import "server-only";

import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlace } from "./places";
import { getMockup } from "./store";
import { buildView, type MockupView } from "./view";

/**
 * One record + Google lookup per request, shared by the layout, the page and
 * generateMetadata. `null` for an unknown slug or a business Google lists as
 * permanently closed; both get the "preview has expired" page.
 */
export const loadView = cache(async (slug: string): Promise<MockupView | null> => {
  const m = await getMockup(slug);
  if (!m) return null;
  const place = await getPlace(m.placeId);
  if (place?.closedPermanently) return null;
  return buildView(m, place);
});

export const requireView = async (slug: string): Promise<MockupView> => {
  const view = await loadView(slug);
  if (!view) notFound();
  return view;
};

const EXPIRED: Metadata = {
  title: { absolute: "This preview has expired" },
  robots: { index: false, follow: false },
};

/**
 * Title, noindex and link-preview text for a mockup page. The OG image itself
 * comes from app/mockup/[slug]/opengraph-image.tsx for every page under it.
 */
export const mockupMetadata = async (slug: string, page?: string): Promise<Metadata> => {
  const m = await getMockup(slug);
  if (!m) return EXPIRED;
  const view = await loadView(slug);
  const t = view?.t;
  const title = page
    ? `${page} | ${m.businessName}`
    : `${m.businessName} | ${t?.title ?? "Home"} in ${m.city}, ${m.state}`;
  const description = `A website preview built for ${m.businessName}.`;
  // A subpage's own openGraph object replaces the one it would inherit, image
  // and all, so subpages point at the home page's generated image themselves.
  const images = page
    ? [{ url: `/mockup/${m.slug}/opengraph-image`, width: 1200, height: 630, alt: "Your new website is ready" }]
    : undefined;
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    openGraph: {
      title: `${m.businessName}: your new website`,
      description,
      siteName: "Fynd",
      type: "website",
      url: `/mockup/${m.slug}`,
      ...(images && { images }),
    },
    twitter: {
      card: "summary_large_image",
      title: `${m.businessName}: your new website`,
      description,
      ...(images && { images }),
    },
  };
};

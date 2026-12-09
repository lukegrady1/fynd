import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fill,
  findRatingPage,
  googleReviewUrl,
  ratingCopy,
} from "@/content/rating-pages";
import { RatingFlow } from "@/components/rate/RatingFlow";

/**
 * /rate/<slug> — a client's review link. 5 stars → their Google review
 * form; 1–4 → private feedback emailed to them, with the Google link still
 * on that form (see the note in `src/content/rating-pages.ts`). Never
 * linked from the site and noindex, like /mockup.
 */

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findRatingPage((await params).slug);
  return {
    title: { absolute: page ? fill(ratingCopy.metaTitle, page) : "Not found" },
    robots: { index: false, follow: false },
  };
}

export default async function RatePage({ params }: Props) {
  const page = findRatingPage((await params).slug);
  if (!page) notFound();

  return (
    <RatingFlow
      slug={page.slug}
      businessName={page.businessName}
      logo={page.logo ?? null}
      googleUrl={googleReviewUrl(page)}
      accent={page.accent ?? "#0B63CE"}
      accentInk={page.accentInk ?? "#FFFFFF"}
    />
  );
}

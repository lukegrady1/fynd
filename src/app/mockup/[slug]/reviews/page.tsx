import { notFound } from "next/navigation";
import { PageTitle } from "@/components/mockup/MockupShell";
import { pageHeading } from "@/lib/mockup/headings";
import { loadView, mockupMetadata, requireView } from "@/lib/mockup/load";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const view = await loadView(slug);
  return mockupMetadata(slug, view ? pageHeading(view, "reviews") : undefined);
}

/** Title only, like the reference's inner pages; the H1 is the page's search phrase. */
export default async function Page({ params }: Props) {
  const view = await requireView((await params).slug);
  if (!view.hasReviews) notFound();
  return <PageTitle view={view} title={pageHeading(view, "reviews")} />;
}

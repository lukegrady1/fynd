import { notFound } from "next/navigation";
import { PageTitle } from "@/components/mockup/MockupShell";
import { serviceHeading } from "@/lib/mockup/headings";
import { loadView, mockupMetadata, requireView } from "@/lib/mockup/load";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; service: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, service } = await params;
  const view = await loadView(slug);
  const s = view?.services.find((x) => x.slug === service);
  return mockupMetadata(slug, view && s ? serviceHeading(view, s.name) : undefined);
}

/** One service: its name as the page title, nothing else (like the reference). */
export default async function ServicePage({ params }: Props) {
  const { slug, service } = await params;
  const view = await requireView(slug);
  const s = view.services.find((x) => x.slug === service);
  if (!s) notFound();
  return <PageTitle view={view} title={serviceHeading(view, s.name)} />;
}

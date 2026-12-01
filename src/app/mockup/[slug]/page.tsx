import { MasterMockup } from "@/components/mockup/MasterMockup";
import { mockupMetadata, requireView } from "@/lib/mockup/load";

/**
 * /mockup/<slug> — a personalized website preview for one cold-text lead.
 * Built from MOCKUP_BUILD.md. Never linked from anywhere, noindex (here and as
 * an X-Robots-Tag header in next.config.ts), and rendered per request so the
 * Google photos and reviews are always live.
 */

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return mockupMetadata((await params).slug);
}

export default async function MockupHome({ params }: Props) {
  return <MasterMockup view={await requireView((await params).slug)} />;
}

import type { ReactNode } from "react";
import { MockupShell } from "@/components/mockup/MockupShell";
import { loadView } from "@/lib/mockup/load";

/**
 * Every /mockup/<slug>/… page shares the nav, footer and phone bar. An
 * unknown slug renders bare here, and its page's notFound() shows the
 * "preview has expired" page (./not-found.tsx).
 */
export const dynamic = "force-dynamic";

export default async function MockupLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const view = await loadView(slug);
  if (!view) return children;
  return <MockupShell view={view}>{children}</MockupShell>;
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "This preview has expired" },
  robots: { index: false, follow: false },
};

/** Unknown slug, or a business Google lists as permanently closed. */
export default function MockupNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-fynd-gray px-6 text-center">
      <span aria-hidden className="text-5xl">⏳</span>
      <h1 className="mt-6 text-h1 text-ink">This preview has expired</h1>
      <p className="mt-3 max-w-md text-body text-ink-soft">
        The website preview at this link isn&apos;t available any more. If you&apos;d still like a new site for
        your business, we&apos;d be glad to build one.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-fynd-blue px-6 font-semibold text-white transition hover:brightness-110"
      >
        Visit Fynd
      </Link>
    </main>
  );
}

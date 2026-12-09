import type { Metadata } from "next";

import { domainAccess, domainAccessPage as copy } from "@/content/onboarding-steps";
import { Container } from "@/components/ui/Layout";
import { FunnelFooter, FunnelHeader } from "@/components/sections/review/PageChrome";

/**
 * /onboarding/domain-access — how to give Fynd access to a domain, per
 * registrar, as a page Luke can send to anyone (a client, or whoever
 * manages their domain). Same shape as /onboarding/google-profile:
 * plain instructions, no session, noindex.
 *
 * The steps come from `domainAccess.options` (the onboarding step's own),
 * so updating a registrar there updates both. Its "Somewhere else" option
 * is swapped for this page's wording, which doesn't assume a welcome email.
 */
export const metadata: Metadata = {
  title: `${copy.title} · Fynd`,
  robots: { index: false, follow: false },
};

const anchor = (label: string) =>
  label.replace(/^On\s+/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

const name = (label: string) => label.replace(/^On\s+/i, "");

export default function DomainAccessPage() {
  const registrars = (domainAccess.options ?? []).filter((o) => o.steps);

  return (
    <>
      <FunnelHeader />
      <main className="flex-1 bg-white py-12 lg:py-20">
        <Container>
          <div className="mx-auto max-w-[680px]">
            <h1 className="text-h1 text-ink">{copy.title}</h1>
            <p className="mt-3 text-body text-ink-soft">{copy.intro}</p>

            <nav aria-label={copy.jump} className="mt-8 rounded-md bg-fynd-gray p-5">
              <p className="text-body font-semibold text-ink">{copy.jump}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {[...registrars.map((o) => o.label), copy.elsewhere.label].map((label) => (
                  <li key={label}>
                    <a
                      href={`#${anchor(label)}`}
                      className="inline-flex h-10 items-center rounded-full border border-line bg-white px-4 text-small font-semibold text-ink hover:border-fynd-blue"
                    >
                      {name(label)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {registrars.map((o) => (
              <section key={o.label} id={anchor(o.label)} className="mt-12 scroll-mt-6">
                <h2 className="text-h2 text-ink">{name(o.label)}</h2>
                {o.text && <p className="mt-2 text-body text-ink-soft">{o.text}</p>}
                <ol className="mt-5 space-y-3">
                  {o.steps!.map((s, i) => (
                    <li key={i} className="flex gap-3 text-body text-ink-soft">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fynd-blue text-small font-semibold text-white"
                      >
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                {o.note && (
                  <p className="mt-4 rounded-md bg-fynd-gray p-4 text-small text-ink-soft">{o.note}</p>
                )}
              </section>
            ))}

            <section id={anchor(copy.elsewhere.label)} className="mt-12 scroll-mt-6">
              <h2 className="text-h2 text-ink">{copy.elsewhere.label}</h2>
              <p className="mt-3 text-body text-ink-soft">{copy.elsewhere.text}</p>
            </section>

            <div className="mt-10 rounded-md border-l-4 border-fynd-orange bg-fynd-gray p-5">
              <p className="text-body font-semibold text-ink">{copy.unsure.heading}</p>
              <p className="mt-1 text-body text-ink-soft">{copy.unsure.body}</p>
            </div>

            <div className="mt-10 rounded-md bg-fynd-gray p-5">
              <p className="text-body text-ink">{copy.after}</p>
            </div>
          </div>
        </Container>
      </main>
      <FunnelFooter />
    </>
  );
}

import { Check } from "lucide-react";
import { growth } from "@/content/copy";
import { supplied } from "@/content/testimonials";
import { Container } from "@/components/ui/Layout";
import { Reveal } from "@/components/sections/review/Reveal";
import { ScrollButton } from "@/components/sections/manage/ScrollButton";

/**
 * The navy half of /growth, in the reference page's order: client proof,
 * owner questions, what's included. One section, one background, no
 * texture (the hero above carries the page's one).
 *
 * The proof strip renders REAL quotes only (`supplied()`), never the
 * placeholders, and today that is none, so only the price line shows.
 */
export function GrowthSections({ targetId }: { targetId: string }) {
  const quotes = supplied();

  return (
    <section className="bg-navy pb-16 pt-12 text-white lg:pb-24 lg:pt-16">
      <Container>
        {quotes.length > 0 && (
          <ul className="mx-auto grid max-w-[1000px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quotes.map((t) => (
              <li key={t.business} className="rounded-md border border-white/10 bg-navy-card p-5">
                <p className="text-body text-white">“{t.quote}”</p>
                <p className="mt-4 text-small font-semibold text-white">{t.name ?? t.business}</p>
                {t.name && <p className="text-small text-white/72">{t.business}</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="mx-auto mt-6 max-w-[420px] text-center text-small text-white/72">
          {growth.proof.priceLine}
        </p>

        <Reveal className="mx-auto mt-16 max-w-[640px] lg:mt-20">
          <h2 className="text-center text-h1 text-white">
            {growth.faq.lead} <span className="text-fynd-green">{growth.faq.accent}</span>
          </h2>
          <ul className="mt-8 grid gap-3">
            {growth.faq.items.map((item) => (
              <li key={item.q} className="rounded-md border border-white/10 bg-navy-card p-5">
                <h3 className="text-body font-semibold text-fynd-green">{item.q}</h3>
                <p className="mt-1.5 text-small text-white/72">{item.a}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mx-auto mt-16 max-w-[880px] lg:mt-20">
          <h2 className="text-center text-h1 text-white">
            {growth.included.lead} <span className="text-fynd-green">{growth.included.accent}</span>
          </h2>
          <div className="mt-8 gap-4 sm:columns-2 [&>*]:mb-4">
            {growth.included.groups.map((group) => (
              <div
                key={group.title}
                className="break-inside-avoid rounded-md border border-white/10 bg-navy-card p-5"
              >
                <h3 className="text-micro uppercase text-fynd-green">{group.title}</h3>
                <ul className="mt-3 grid gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2 text-small text-white/85">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-fynd-green"
                        strokeWidth={2}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-[520px] text-center text-body text-white">
            {growth.included.total}
          </p>
          <div className="mt-6 flex justify-center">
            <ScrollButton targetId={targetId} label={growth.stickyCta} section="growth_included" />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

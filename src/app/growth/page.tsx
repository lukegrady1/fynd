import type { Metadata } from "next";
import { growth, meta } from "@/content/copy";
import { parseParams, type SearchParams } from "@/lib/params";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Layout";
import { DotGrid } from "@/components/textures/Textures";
import { PageTracking } from "@/components/sections/review/PageTracking";
import { FunnelFooter } from "@/components/sections/review/PageChrome";
import { StickyCta } from "@/components/sections/review/StickyCta";
import { GrowthVideo } from "@/components/sections/growth/GrowthVideo";
import { GrowthQuiz } from "@/components/sections/growth/GrowthQuiz";
import { GrowthSections } from "@/components/sections/growth/GrowthSections";

/**
 * /growth — the call-booking funnel for the growth plan: full management,
 * $297/mo, website built free
 * (Luke, Nov 23, 2026: alveradigital.com/growth's structure in Fynd's
 * offer and branding). Top to bottom: the logo alone -> the two-line
 * headline and the offer in one sentence -> the VSL (Luke's to record;
 * a same-size placeholder until then) -> the button that opens
 * the two-question card (#book), which records the lead and lands on the
 * /demo calendar -> real client quotes and the price line -> four owner
 * questions -> what's included -> the total. The sticky pill scrolls back
 * to the card once it's off screen. Copy is `growth` in copy.ts.
 *
 * A link people are sent, like /watch: noindex, the logo is not a link,
 * the footer has no services column, and nothing on the site links here.
 */
export const metadata: Metadata = {
  title: meta.growth.title,
  description: meta.growth.description,
  robots: { index: false, follow: false },
};

const BOOK_ID = "book";

export default async function GrowthPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = parseParams(await searchParams);

  return (
    <>
      <PageTracking page="growth" cid={params.cid} />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-white pb-12 pt-6 lg:pb-16">
          <DotGrid className="-z-10 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
          <Container>
            <header className="flex justify-center">
              <Logo tone="dark" priority />
            </header>

            <div className="mx-auto mt-8 max-w-[1000px] text-center lg:mt-10">
              <h1 className="text-hero text-ink">
                <span className="block">{growth.hero.line1}</span>
                <span className="block text-fynd-green-text">{growth.hero.line2}</span>
              </h1>
              <p className="mx-auto mt-4 max-w-[640px] text-body text-ink-soft">{growth.hero.sub}</p>
            </div>

            <div className="mx-auto mt-8 max-w-[720px]">
              <GrowthVideo />
            </div>

            <div className="mt-6">
              <GrowthQuiz id={BOOK_ID} />
            </div>
          </Container>
        </section>

        <GrowthSections targetId={BOOK_ID} />
      </main>

      <FunnelFooter services={false} />

      <StickyCta
        ctaLabel={growth.stickyCta}
        targetId={BOOK_ID}
        showAfterId={BOOK_ID}
        showPrice={false}
      />
    </>
  );
}

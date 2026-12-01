import { ArrowRight, ChevronDown, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/sections/review/Reveal";
import type { MockupView } from "@/lib/mockup/view";
import { QuoteForm } from "./QuoteForm";
import {
  Attribution,
  Container,
  Photo,
  PhotoPlaceholder,
  SectionHeading,
  Stars,
  primaryBtn,
  telHref,
} from "./ui";

/**
 * The mockup HOME page body (/mockup/<slug>). The banner, nav, footer and
 * mobile bar are the layout's (MockupShell), shared with every subpage.
 *
 * This is the BUSINESS's site, not Fynd's: it takes the trade's accent color
 * from its config instead of the Fynd palette. Every section that needs data
 * the business doesn't have is left out rather than filled with something
 * made up.
 */

export function MasterMockup({ view }: { view: MockupView }) {
  const { m, t, f, base, services, hero, about, gallery, rating, reviews, mapsUri } = view;
  const v = m.variant % 3;
  // Whole rows only: 6 -> 3x2, 4 or 5 -> 4 across, 3 -> 3 across, 2 -> 2.
  const shown = gallery.slice(0, gallery.length >= 6 ? 6 : gallery.length >= 4 ? 4 : gallery.length);
  const galleryCols =
    shown.length === 4 ? "md:grid-cols-4" : shown.length === 2 ? "" : "md:grid-cols-3";
  const place = `${m.city}, ${m.state}`;

  return (
    <>
      <main id="top">
        {/* 3. Hero */}
        <section className="relative isolate overflow-hidden bg-[#0B132B] text-white">
          {hero ? (
            <Photo
              photo={hero}
              alt={`${m.businessName}`}
              priority
              sizes="100vw"
              className="absolute inset-0 -z-10 size-full"
            />
          ) : (
            <PhotoPlaceholder className="absolute inset-0 -z-10" />
          )}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,19,43,0.35)_0%,rgba(11,19,43,0.75)_55%,rgba(11,19,43,0.95)_100%)] md:bg-[linear-gradient(90deg,rgba(11,19,43,0.92)_0%,rgba(11,19,43,0.7)_50%,rgba(11,19,43,0.25)_100%)]"
          />
          <Container className="grid min-h-[640px] items-center gap-10 pt-40 pb-12 sm:min-h-[700px] lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-14 lg:pb-20 xl:min-h-[820px] xl:pt-48">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold backdrop-blur">
                <MapPin className="size-4 text-(--accent-on-dark)" strokeWidth={2} aria-hidden />
                Serving {m.city} &amp; surrounding areas
              </p>
              <h1 className="mt-5 text-[2.25rem] font-bold leading-[1.08] tracking-tight text-balance sm:text-6xl">
                {f(t.heroHeadlines[v])}
              </h1>
              <p className="mt-5 max-w-xl text-lg font-medium text-white/85">{f(t.heroSubheads[v])}</p>
              {rating && (
                <a
                  href={mapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0B132B] shadow-lg"
                >
                  <span className="text-base font-bold">{rating.value.toFixed(1)}</span>
                  <Stars value={rating.value} />
                  <span className="text-[#5A6478]">· {rating.count.toLocaleString("en-US")} Google reviews</span>
                </a>
              )}
              <div className="mt-8">
                <a href={telHref(m.phoneE164)} className={primaryBtn}>
                  <Phone className="size-5" strokeWidth={2} aria-hidden />
                  Call {m.phone}
                </a>
              </div>
            </div>

            {/* 4. Quote form, in the hero like North & Oak's. #quote is every "Get free quote" button's target. */}
            <div id="quote" className="scroll-mt-32 w-full lg:justify-self-end">
              <QuoteForm services={services.map((s) => s.name)} />
            </div>
            {hero && <Attribution photo={hero} className="text-white/55 lg:absolute lg:right-8 lg:bottom-4" />}
          </Container>
        </section>

        {/* 5. Services */}
        <section className="py-16 sm:py-24">
          <Container>
            <Reveal>
              <SectionHeading eyebrow={`${t.title} in ${m.city}`} title={t.servicesIntro[v]} />
            </Reveal>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {services.map((s, i) => (
                <Reveal key={s.slug} delay={Math.min(i, 4) * 0.04} offset={30}>
                  <Link
                    href={`${base}/services/${s.slug}`}
                    className="flex h-full gap-4 rounded-2xl border border-[#E3E7EE] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg sm:block sm:p-6">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-(--accent)/12 text-(--accent-text)">
                      <s.icon className="size-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="block">
                      <h3 className="text-lg font-bold sm:mt-5">{s.name}</h3>
                      {s.blurb && <p className="mt-1 font-medium text-[#5A6478] sm:mt-1.5">{s.blurb}</p>}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        {/* 6. About */}
        <section className="bg-[#F5F7FA] py-16 sm:py-24">
          <Container className={`grid items-center gap-10 md:gap-16 ${about ? "md:grid-cols-2" : "max-w-3xl"}`}>
            {about && (
              <Reveal className="order-2 md:order-1">
                <figure>
                  <Photo
                    photo={about}
                    alt={`${m.businessName} at work`}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="aspect-[4/3] w-full rounded-3xl shadow-xl"
                  />
                  <figcaption className="mt-2">
                    <Attribution photo={about} className="text-[#5A6478]" />
                  </figcaption>
                </figure>
              </Reveal>
            )}
            <Reveal className="order-1 md:order-2">
              <SectionHeading eyebrow="About us" title={f(t.aboutHeadings[v])} />
              <p className="mt-5 text-lg font-medium leading-relaxed text-[#3D475C]">{f(t.aboutParagraphs[v])}</p>
              <a href="#quote" className={`${primaryBtn} mt-8`}>
                Get a Free Quote <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
              </a>
            </Reveal>
          </Container>
        </section>

        {/* 7. Gallery */}
        {gallery.length >= 2 && (
          <section className="py-16 sm:py-24">
            <Container>
              <Reveal>
                <SectionHeading eyebrow="Our work" title="Recent photos" />
              </Reveal>
              <div className={`mt-10 grid grid-cols-2 gap-3 sm:gap-4 ${galleryCols}`}>
                {shown.map((p, i) => (
                  <Reveal
                    key={p.url}
                    delay={Math.min(i, 3) * 0.04}
                    offset={20}
                    className={shown.length === 3 && i === 0 ? "col-span-2 md:col-span-1" : undefined}
                  >
                    <figure className="group relative overflow-hidden rounded-2xl bg-[#EEF0F4]">
                      <Photo
                        photo={p}
                        alt={`${m.businessName} photo ${i + 1}`}
                        sizes="(min-width: 768px) 33vw, 50vw"
                        className={`w-full transition duration-500 group-hover:scale-[1.03] ${shown.length === 3 && i === 0 ? "aspect-[2/1] md:aspect-square" : "aspect-square"}`}
                      />
                      {p.attribution && (
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2 text-white/85">
                          <Attribution photo={p} />
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                ))}
              </div>
            </Container>
          </section>
        )}

        {/* 8. Reviews */}
        {reviews.length > 0 && (
          <section className="bg-[#0B132B] py-16 text-white sm:py-24">
            <Container>
              <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--accent)">Reviews</p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">What customers say</h2>
                </div>
                {rating && (
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-bold">{rating.value.toFixed(1)}</span>
                    <span>
                      <Stars value={rating.value} className="size-5" />
                      <span className="mt-1 block text-sm text-white/70">
                        {rating.count.toLocaleString("en-US")} reviews on Google
                      </span>
                    </span>
                  </div>
                )}
              </Reveal>
              <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {reviews.map((r, i) => (
                  <Reveal key={`${r.author}-${i}`} delay={Math.min(i, 3) * 0.05} offset={30}>
                    <figure className="flex h-full flex-col rounded-2xl bg-white p-6 text-[#0B132B]">
                      <Stars value={r.rating} />
                      <blockquote className="mt-4 line-clamp-[8] flex-1 font-medium leading-relaxed text-[#3D475C]">
                        {r.text}
                      </blockquote>
                      <figcaption className="mt-5 flex items-center gap-3 border-t border-[#EEF0F4] pt-4">
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-(--accent)/15 font-bold text-(--accent-text)">
                          {r.author.charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{r.author}</span>
                          <span className="block text-sm text-[#5A6478]">{r.when ? `${r.when} · Google` : "Google"}</span>
                        </span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
              {mapsUri && (
                <a
                  href={mapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 font-semibold text-white hover:underline"
                >
                  See all reviews on Google <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                </a>
              )}
            </Container>
          </section>
        )}

        {/* 9. Service area */}
        <section className="py-16 sm:py-24">
          <Container>
            <Reveal>
              <div className="flex flex-col items-center gap-8 rounded-3xl border border-[#E3E7EE] bg-[#F5F7FA] px-6 py-12 text-center sm:px-12 md:flex-row md:text-left">
                <span aria-hidden className="relative inline-flex size-28 shrink-0 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-(--accent)/10" />
                  <span className="absolute inset-4 rounded-full bg-(--accent)/15" />
                  <span className="relative inline-flex size-12 items-center justify-center rounded-full bg-(--accent) text-(--accent-ink) shadow-lg">
                    <MapPin className="size-6" strokeWidth={2} />
                  </span>
                </span>
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--accent-text)">Service area</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                    Proudly serving {place} &amp; surrounding areas
                  </h2>
                  <p className="mt-3 font-medium text-[#5A6478]">
                    Not sure if we cover your address? Call <a href={telHref(m.phoneE164)} className="font-semibold text-[#0B132B] underline-offset-4 hover:underline">{m.phone}</a> and ask.
                  </p>
                </div>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* 10. FAQ */}
        <section className="pb-16 sm:pb-24">
          <Container className="max-w-3xl">
            <Reveal>
              <SectionHeading eyebrow="FAQ" title="Common questions" center />
            </Reveal>
            <div className="mt-10 divide-y divide-[#E3E7EE] rounded-2xl border border-[#E3E7EE] bg-white">
              {t.faq.map((item) => (
                <details key={item.q} className="group px-5 sm:px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f(item.q)}
                    <ChevronDown
                      className="size-5 shrink-0 text-(--accent-text) transition group-open:rotate-180"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </summary>
                  <p className="pb-5 font-medium text-[#5A6478]">{f(item.a)}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        {/* 11. Final CTA */}
        <section className="bg-(--accent) py-14 text-(--accent-ink) sm:py-20">
          <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Need {/^([aeiou]|HVAC)/i.test(t.label) ? "an" : "a"} {t.label} in {m.city}?
            </h2>
            <a
              href={telHref(m.phoneE164)}
              className="inline-flex h-14 shrink-0 items-center gap-2 rounded-xl bg-[#0B132B] px-7 text-lg font-semibold text-white shadow-xl transition hover:bg-black"
            >
              <Phone className="size-5" strokeWidth={2} aria-hidden />
              Call {m.phone}
            </a>
          </Container>
        </section>
      </main>

    </>
  );
}

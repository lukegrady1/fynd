import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { Clock, Phone } from "lucide-react";
import { buildNav, type MockupView } from "@/lib/mockup/view";
import { Header } from "./Header";
import { Container, Photo, PhotoPlaceholder, Stars, telHref } from "./ui";

/**
 * Everything around a mockup page: the accent variables, the nav (with the
 * preview banner), the footer in North & Oak's columns, and the phone bar.
 * Rendered once by app/mockup/[slug]/layout.tsx for every page.
 */
export function MockupShell({ view, children }: { view: MockupView; children: ReactNode }) {
  const { m, t, base, services, rating, hours, hasWork, hasReviews } = view;

  const style = {
    "--accent": t.accentColor,
    "--accent-ink": t.accentInk,
    "--accent-text": t.accentText,
    "--accent-deep": t.accentDeep,
    "--accent-on-dark": t.accentOnDark,
  } as CSSProperties;

  const business = [
    { label: "Home", href: base },
    { label: "About", href: `${base}/about` },
    ...(hasWork ? [{ label: "Our Work", href: `${base}/our-work` }] : []),
    ...(hasReviews ? [{ label: "Reviews", href: `${base}/reviews` }] : []),
    { label: "Contact", href: `${base}/contact` },
  ];

  const colHead = "border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.12em] text-white uppercase";
  const colLink = "text-[15px] text-white/70 transition hover:text-white";

  return (
    <div style={style} className="min-h-screen bg-white pb-20 font-sans text-[#0B132B] xl:pb-0">
      <Header
        base={base}
        name={m.businessName}
        phone={m.phone}
        phoneE164={m.phoneE164}
        items={buildNav(view)}
      />

      {children}

      <footer className="bg-[#060D18] pt-12 pb-10 text-white/75">
        <Container className="grid max-w-[1250px] gap-10 md:grid-cols-2 lg:grid-cols-[264px_1fr_1fr_1fr] lg:gap-10">
          <div className="self-start rounded-xl bg-[#0F1218] p-6 text-center">
            <p className="text-xl font-bold tracking-wide text-white uppercase">{m.businessName}</p>
            {rating && (
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-white">
                <Stars value={rating.value} />
                <span className="font-semibold">{rating.value.toFixed(1)}</span>
                <span className="text-white/60">({rating.count.toLocaleString("en-US")})</span>
              </p>
            )}
            <a href={telHref(m.phoneE164)} className="mt-3 inline-flex items-center gap-2 text-white/80 hover:text-white">
              <Phone className="size-4" strokeWidth={1.75} aria-hidden />
              {m.phone}
            </a>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link
                href={`${base}/contact`}
                className="inline-flex h-11 items-center justify-center rounded border border-white/60 text-xs font-semibold tracking-wide text-white uppercase hover:bg-white/10"
              >
                Contact
              </Link>
              <Link
                href={`${base}#quote`}
                className="inline-flex h-11 items-center justify-center rounded bg-(--accent) text-xs font-semibold tracking-wide text-(--accent-ink) uppercase hover:brightness-110"
              >
                Get a quote
              </Link>
            </div>
          </div>

          <div>
            <p className={colHead}>Services</p>
            <ul className="mt-4 space-y-2.5">
              {services.slice(0, 7).map((s) => (
                <li key={s.slug}>
                  <Link href={`${base}/services/${s.slug}`} className={colLink}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`${base}/services`} className="mt-4 inline-block font-semibold text-(--accent-on-dark) hover:underline">
              All services →
            </Link>
          </div>

          <div>
            <p className={colHead}>Service area</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href={`${base}/service-areas`} className={colLink}>
                  {m.city}, {m.state}
                </Link>
              </li>
              <li className="text-[15px] text-white/50">&amp; surrounding areas</li>
            </ul>
            {hours && (
              <>
                <p className={`${colHead} mt-8 flex items-center gap-2`}>
                  <Clock className="size-4" strokeWidth={1.75} aria-hidden /> Hours
                </p>
                <ul className="mt-4 space-y-1 text-sm text-white/70">
                  {hours.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div>
            <p className={colHead}>Business</p>
            <ul className="mt-4 space-y-2.5">
              {business.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={colLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
        <Container className="mt-12 flex max-w-[1250px] flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          {view.fromGoogle ? <span>Photos &amp; reviews from Google</span> : <span />}
          <a href="https://fynnd.co" className="hover:text-white">
            Site preview by Fynd
          </a>
        </Container>
      </footer>

      {/* Phone sticky bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-[#E3E7EE] bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur xl:hidden">
        <a
          href={telHref(m.phoneE164)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-(--accent) font-semibold text-(--accent-ink)"
        >
          <Phone className="size-5" strokeWidth={2} aria-hidden /> Call
        </a>
        <Link
          href={`${base}#quote`}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-[#0B132B] font-semibold text-white"
        >
          Free Quote
        </Link>
      </div>
    </div>
  );
}

/**
 * A subpage: just its title over the business's photo, the way North & Oak's
 * inner pages are (Luke, Dec 1, 2026: "doesn't need actual content on those
 * individual pages").
 */
export function PageTitle({ view, title }: { view: MockupView; title: string }) {
  return (
    <main>
      <section className="relative isolate flex min-h-[300px] items-end overflow-hidden bg-[#0B132B] text-white sm:min-h-[372px] sm:items-center">
        {view.hero ? (
          <Photo photo={view.hero} alt="" priority sizes="100vw" className="absolute inset-0 -z-10 size-full" />
        ) : (
          <PhotoPlaceholder className="absolute inset-0 -z-10" />
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgba(11,19,43,0.55)]" />
        <Container className="pt-40 pb-12 text-center sm:pt-40 sm:pb-0 xl:pt-44">
          <h1 className="mx-auto max-w-4xl text-[2rem] leading-[1.1] font-bold tracking-tight text-balance drop-shadow-lg sm:text-5xl lg:text-6xl">
            {title}
          </h1>
        </Container>
      </section>
    </main>
  );
}

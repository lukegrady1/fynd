"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import type { NavItem, NavLink } from "@/lib/mockup/view";

/**
 * The mockup nav, after alveradigital.com/mockup/north-and-oak: fixed and
 * see-through over the hero, it shrinks and darkens once the page scrolls.
 * Desktop dropdowns open on hover and on click (for touch laptops), with an
 * accent rule on top; phones get a drawer from the right with each group as
 * an accordion. The preview banner rides on top of it.
 */

type Props = {
  base: string;
  name: string;
  phone: string;
  phoneE164: string;
  items: NavItem[];
};

const isGroup = (i: NavItem): i is Extract<NavItem, { children: NavLink[] }> => "children" in i;

const linkProps = (l: NavLink) => (l.external ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** Internal pages through next/link; tel: and Google links as plain anchors. */
const NavAnchor = ({ link, className, onClick }: { link: NavLink; className: string; onClick?: () => void }) =>
  link.href.startsWith("/") ? (
    <Link href={link.href} className={className} onClick={onClick}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={className} onClick={onClick} {...linkProps(link)}>
      {link.label}
    </a>
  );

/** The white bar under a hovered or open item. */
const Underline = () => (
  <span
    aria-hidden
    className="pointer-events-none absolute -bottom-1 left-0 h-[3px] w-full origin-left scale-x-0 bg-current transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100 group-data-[open=true]:scale-x-100"
  />
);

/**
 * The business name is never cut off (Luke, Dec 1, 2026: Chambers Electric
 * was cropped on desktop). It wraps onto two lines instead of truncating, it
 * steps down a size as it gets longer, and on desktop the full nav only shows
 * when the name and the nav actually fit side by side: otherwise that site
 * keeps the menu button, the way phones do. Names run to 107 characters
 * (keyword-stuffed GBP names), so no fixed width works for all of them.
 */
const nameSize = (name: string) =>
  name.length <= 20
    ? "text-xl"
    : name.length <= 34
      ? "text-lg"
      : name.length <= 60
        ? "text-base"
        : "text-sm sm:text-base";
/** At most two lines of this width beside the nav (keep in step with xl:max-w-[300px] below). */
const LOGO_MAX = 300;
/** First paint, before the header can measure itself: long names start compact. */
const guessCompact = (name: string) => name.length > 30;

export function Header({ base, name, phone, phoneE164, items }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(() => guessCompact(name));
  /** Short of room for the phone pill: the phone becomes an icon button. */
  const [tight, setTight] = useState(false);
  const pillRef = useRef<HTMLAnchorElement>(null);
  const pillMax = useRef(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const actionsMax = useRef(0);
  const tightRef = useRef(false);
  const [open, setOpen] = useState<number | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [accordion, setAccordion] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Does the full desktop row fit? The nav and actions stay laid out (just
  // invisible) while compact, so they can always be measured.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const measure = () => {
      const row = rowRef.current;
      const list = listRef.current;
      const actions = actionsRef.current;
      const logo = measureRef.current;
      if (!desktop.matches || !row || !list || !actions || !logo) return;
      // The phone pill turns into plain text on scroll; size for the wider one.
      const pill = pillRef.current;
      if (!pill) return;
      // offsetWidth, not scrollWidth: scrollWidth counts the closed dropdown
      // panels hanging off the nav, which made every site look too wide.
      // The pill stays laid out (invisible) when the icon replaces it, so it
      // can be measured either way. Widest seen wins: it shrinks on scroll.
      const ICON = 44;
      const gap = 12;
      pillMax.current = Math.max(pillMax.current, pill.offsetWidth);
      const shown = actions.offsetWidth - (tightRef.current ? ICON : pill.offsetWidth) - gap;
      actionsMax.current = Math.max(actionsMax.current, shown);
      const natural = logo.offsetWidth;
      // Up to two lines of LOGO_MAX beside the nav; a name that needs three goes compact.
      const logoBox = natural > 2 * LOGO_MAX - 16 ? Infinity : Math.min(natural, LOGO_MAX);
      const style = getComputedStyle(row);
      const room =
        row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 2 * parseFloat(style.columnGap) - 8;
      const base = logoBox + list.offsetWidth + actionsMax.current + gap;
      const fitsFull = base + pillMax.current <= room;
      const fitsTight = base + ICON <= room;
      tightRef.current = !fitsFull;
      setTight(!fitsFull);
      setCompact(!fitsFull && !fitsTight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (rowRef.current) ro.observe(rowRef.current);
    desktop.addEventListener("change", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, []);

  // Links close the menus themselves (onClick); Escape and a click outside do too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [drawer]);

  // The quote form lives on the home page; the inner pages are titles only.
  const contact = `${base}#quote`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${
          scrolled ? "bg-[rgba(6,13,24,0.82)]" : "bg-[rgba(12,12,14,0.32)]"
        } backdrop-blur-md`}
      >
        {/* Preview banner */}
        <div className="bg-[#0B132B] text-white">
          <p className="mx-auto max-w-[1440px] px-4 py-2 text-center text-[13px] leading-snug text-balance">
            <span aria-hidden>👋 </span>Preview built for <strong className="font-semibold">{name}</strong> by Fynd
          </p>
        </div>

        <div
          ref={rowRef}
          className={`relative mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-4 transition-[min-height] duration-300 sm:px-6 ${
            scrolled ? "min-h-16" : "min-h-[72px] xl:min-h-28"
          }`}
        >
          <Link
            href={base}
            className={`min-w-0 py-2 leading-tight font-bold tracking-tight text-balance break-words ${nameSize(name)} ${
              compact ? "" : "xl:max-w-[300px] xl:shrink-0"
            }`}
          >
            {name}
          </Link>
          {/* The name on one line at its desktop size, measured to decide whether the full nav fits. */}
          <span aria-hidden className="pointer-events-none invisible absolute top-0 left-0 size-0 overflow-hidden">
            <span ref={measureRef} className={`font-bold tracking-tight whitespace-nowrap ${nameSize(name)}`}>
              {name}
            </span>
          </span>

          {/* Desktop nav */}
          <nav
            ref={navRef}
            aria-label="Main"
            aria-hidden={compact || undefined}
            className={
              compact
                ? "pointer-events-none invisible absolute top-0 left-0 hidden xl:flex"
                : "hidden flex-1 justify-center xl:flex"
            }
          >
            <ul ref={listRef} className="flex items-center gap-6 whitespace-nowrap 2xl:gap-10">
              {items.map((item, i) =>
                isGroup(item) ? (
                  <li
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpen(i)}
                    onMouseLeave={() => setOpen((o) => (o === i ? null : o))}
                  >
                    <button
                      type="button"
                      aria-expanded={open === i}
                      data-open={open === i}
                      onClick={() => setOpen((o) => (o === i ? null : i))}
                      className="group inline-flex items-center gap-1 text-base font-bold whitespace-nowrap text-white/85 outline-none transition-colors hover:text-white focus-visible:text-white data-[open=true]:text-white"
                    >
                      <span className="relative">
                        {item.label}
                        <Underline />
                      </span>
                      <ChevronDown
                        className="size-3 transition duration-200 group-data-[open=true]:rotate-180"
                        strokeWidth={2}
                        aria-hidden
                      />
                    </button>
                    {/* pt bridges the gap so the pointer can travel down into the panel */}
                    <div
                      className={`absolute top-full left-0 pt-4 transition duration-150 ${
                        open === i ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                      }`}
                    >
                      <div className="max-h-[70vh] w-[280px] overflow-y-auto overscroll-contain rounded-md border border-white/10 border-t-2 border-t-(--accent-on-dark) bg-[#141619] p-2 shadow-xl">
                        <ul className="flex flex-col">
                          {item.children.map((c) => (
                            <li key={c.label}>
                              <NavAnchor
                                link={c}
                                onClick={() => setOpen(null)}
                                className="block rounded px-3 py-2 text-[15px] font-medium text-white/90 transition hover:bg-white/5 hover:text-white"
                              />
                            </li>
                          ))}
                        </ul>
                        {item.footer && (
                          <div className="mt-2 border-t border-white/10 pt-2">
                            <NavAnchor
                              link={item.footer}
                              onClick={() => setOpen(null)}
                              className="block rounded px-3 py-2 text-[15px] font-semibold text-(--accent-on-dark) hover:bg-white/5"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group relative inline-flex text-base font-bold whitespace-nowrap text-white/85 transition-colors hover:text-white"
                    >
                      <span className="relative">
                        {item.label}
                        <Underline />
                      </span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          {/* Desktop actions */}
          <div
            ref={actionsRef}
            aria-hidden={compact || undefined}
            className={`items-center gap-3 ${
              compact ? "pointer-events-none invisible absolute top-0 left-0 hidden xl:flex" : "relative hidden shrink-0 xl:flex"
            }`}
          >
            <a
              ref={pillRef}
              href={`tel:${phoneE164}`}
              aria-hidden={tight || undefined}
              tabIndex={tight ? -1 : undefined}
              className={`inline-flex items-center gap-2 font-medium whitespace-nowrap transition ${
                tight ? "pointer-events-none invisible absolute top-0 left-0" : ""
              } ${
                scrolled
                  ? "h-11 px-2 hover:text-white/80"
                  : "h-11 rounded-full border-2 border-white/90 px-5 hover:bg-white hover:text-[#0B132B]"
              }`}
            >
              <Phone className="size-4" strokeWidth={2} aria-hidden />
              {phone}
            </a>
            {tight && (
              <a
                href={`tel:${phoneE164}`}
                aria-label={`Call ${phone}`}
                className="inline-flex size-11 items-center justify-center rounded-full border-2 border-white/90 transition hover:bg-white hover:text-[#0B132B]"
              >
                <Phone className="size-4" strokeWidth={2} aria-hidden />
              </a>
            )}
            <Link
              href={contact}
              className={`inline-flex items-center rounded-md bg-(--accent) px-6 font-semibold tracking-wide whitespace-nowrap text-(--accent-ink) uppercase transition hover:brightness-110 ${
                scrolled ? "h-11 text-sm" : "h-11 xl:h-12"
              }`}
            >
              Get free quote
            </Link>
          </div>

          {/* Phone actions */}
          <div className={`flex shrink-0 items-center gap-1 ${compact ? "" : "xl:hidden"}`}>
            <a
              href={`tel:${phoneE164}`}
              aria-label={`Call ${phone}`}
              className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <Phone className="size-5" strokeWidth={2} aria-hidden />
            </a>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
              className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <Menu className="size-6" strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Phone drawer */}
      <div
        className={`fixed inset-0 z-[60] ${compact ? "" : "xl:hidden"} ${drawer ? "" : "pointer-events-none"}`}
        aria-hidden={!drawer}
      >
        <div
          onClick={() => setDrawer(false)}
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 right-0 flex w-[82%] max-w-sm flex-col overflow-y-auto bg-[#14161A] px-6 pt-5 pb-8 text-white shadow-2xl transition-transform duration-300 ${
            drawer ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawer(false)}
            className="ml-auto inline-flex size-11 items-center justify-center rounded-lg text-white/70 hover:text-white"
          >
            <X className="size-6" strokeWidth={2} aria-hidden />
          </button>
          <ul className="mt-2">
            {items.map((item, i) =>
              isGroup(item) ? (
                <li key={item.label} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={accordion === i}
                    onClick={() => setAccordion((a) => (a === i ? null : i))}
                    className="flex w-full items-center justify-between py-5 text-left text-2xl font-bold"
                  >
                    {item.label}
                    <ChevronDown
                      className={`size-5 transition ${accordion === i ? "rotate-180" : ""}`}
                      strokeWidth={2}
                      aria-hidden
                    />
                  </button>
                  {accordion === i && (
                    <ul className="-mt-1 pb-4">
                      {[...item.children, ...(item.footer ? [item.footer] : [])].map((c) => (
                        <li key={c.label}>
                          <NavAnchor
                            link={c}
                            onClick={() => setDrawer(false)}
                            className={`block py-2.5 text-lg ${
                              c === item.footer ? "font-semibold text-(--accent-on-dark)" : "text-white/80"
                            }`}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.label} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    onClick={() => setDrawer(false)}
                    className="block py-5 text-2xl font-bold"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <Link
            href={contact}
            onClick={() => setDrawer(false)}
            className="mt-8 inline-flex h-14 items-center justify-center rounded-lg bg-(--accent) text-lg font-semibold text-(--accent-ink)"
          >
            Quote
          </Link>
        </div>
      </div>
    </>
  );
}

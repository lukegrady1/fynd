"use client";

import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

/**
 * The quote card in the mockup hero, after North & Oak's: dark, over the
 * business's photo. It sends NOTHING: on submit it says so. No "claim this
 * site" pitch (Luke, Dec 1, 2026); the owner testing their own page just
 * sees that it works.
 */
export function QuoteForm({ services }: { services: string[] }) {
  const [submitted, setSubmitted] = useState(false);

  const card = "rounded-xl border border-white/10 bg-[#0C0E12]/95 p-5 text-white shadow-2xl backdrop-blur sm:p-6";

  if (submitted) {
    return (
      <div className={card} role="status">
        <Sparkles className="size-7 text-(--accent-on-dark)" strokeWidth={1.75} aria-hidden />
        <p className="mt-4 text-2xl leading-snug font-bold">Thanks, request received.</p>
        <p className="mt-2 text-white/80">This is a preview, so nothing was sent.</p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 block w-full text-center text-sm text-white/60 underline underline-offset-4 hover:text-white"
        >
          Back to the form
        </button>
      </div>
    );
  }

  const label = "block text-sm font-medium text-white/90";
  const field =
    "mt-1.5 block w-full rounded-md border border-white/10 bg-[#1A1D23] px-3.5 py-3 text-base text-white outline-none transition placeholder:text-white/35 focus:border-(--accent-on-dark) focus:ring-2 focus:ring-(--accent-on-dark)/30";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className={card}
    >
      <h2 className="text-center text-2xl font-bold tracking-tight sm:text-[1.75rem]">Get a free quote</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Name *
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className={label}>
          Phone *
          <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={field} />
        </label>
      </div>
      <label className={`${label} mt-4`}>
        Email
        <input name="email" type="email" autoComplete="email" className={field} />
      </label>
      <label className={`${label} mt-4`}>
        Service needed
        <span className="relative block">
          <select name="service" defaultValue="" className={`${field} appearance-none pr-10`}>
            <option value="" disabled>
              Select a service
            </option>
            {services.map((s) => (
              <option key={s}>{s}</option>
            ))}
            <option>Something else</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 mt-0.75 size-4 -translate-y-1/2 text-white/60"
            strokeWidth={2}
            aria-hidden
          />
        </span>
      </label>
      <label className={`${label} mt-4`}>
        Tell us what&apos;s going on
        <textarea name="message" rows={3} className={field} />
      </label>
      <button
        type="submit"
        className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-(--accent) font-semibold tracking-wide text-(--accent-ink) uppercase transition hover:brightness-110"
      >
        Request my quote
      </button>
    </form>
  );
}

"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Star } from "lucide-react";
import { ratingCopy as c } from "@/content/rating-pages";
import { cn } from "@/lib/utils";

/**
 * The rating card on /rate/<slug>. Four states:
 *
 *   ask      → five stars
 *   google   → 5 stars picked: "thank you", then off to Google
 *   feedback → 1–4 picked: the private form, with the Google link under it
 *   thanks   → feedback sent
 *
 * The Google link on the feedback form must stay (rating-pages.ts says
 * why). Props are plain strings so the page can stay a server component.
 */

type Props = {
  slug: string;
  businessName: string;
  logo: string | null;
  googleUrl: string;
  accent: string;
  accentInk: string;
};

type Step = "ask" | "google" | "feedback" | "thanks";

/** Google's own star yellow: what people already read as "rating". */
const STAR = "#FBBC04";

const fillBiz = (s: string, biz: string) => s.replaceAll("{business}", biz);

export function RatingFlow({ slug, businessName, logo, googleUrl, accent, accentInk }: Props) {
  const [step, setStep] = useState<Step>("ask");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  // Five stars: a beat to show the thank-you, then Google in the same tab
  // (a new tab would be popup-blocked on some phones after the delay).
  useEffect(() => {
    if (step !== "google") return;
    const t = setTimeout(() => window.location.assign(googleUrl), 700);
    return () => clearTimeout(t);
  }, [step, googleUrl]);

  const pick = (n: number) => {
    setRating(n);
    setStep(n === 5 ? "google" : "feedback");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/rate/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          rating,
          message: form.get("message"),
          name: form.get("name"),
          contact: form.get("contact"),
          website: form.get("website"), // honeypot
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStep("thanks");
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  const vars = { "--accent": accent, "--accent-ink": accentInk } as CSSProperties;
  const shown = hover || rating;

  return (
    <main style={vars} className="flex min-h-dvh flex-col items-center bg-fynd-gray px-4 py-10 sm:py-16">
      <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-line">
        <div className="h-2 bg-[var(--accent)]" />
        <div className="px-6 py-8 sm:px-8">
          <div className="mb-6 flex justify-center">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- per-client file of unknown size
              <img src={logo} alt={businessName} className="max-h-16 w-auto max-w-[220px] object-contain" />
            ) : (
              <p className="text-center text-h3 text-ink">{businessName}</p>
            )}
          </div>

          {step === "ask" && (
            <div className="text-center">
              <h1 className="text-h2 text-ink">{fillBiz(c.ask.heading, businessName)}</h1>
              <p className="mt-2 text-body text-ink-soft">{c.ask.sub}</p>
              <div
                role="radiogroup"
                aria-label={c.ask.sub}
                className="mt-6 flex justify-center gap-1"
                onMouseLeave={() => setHover(0)}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={c.ask.starLabel(n)}
                    onMouseEnter={() => setHover(n)}
                    onFocus={() => setHover(n)}
                    onBlur={() => setHover(0)}
                    onClick={() => pick(n)}
                    className="rounded-sm p-1.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:scale-95"
                  >
                    <Star
                      className="size-11 sm:size-12"
                      strokeWidth={1.75}
                      color={n <= shown ? STAR : "#C5CBD6"}
                      fill={n <= shown ? STAR : "transparent"}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "google" && (
            <div className="text-center" aria-live="polite">
              <Stars n={5} />
              <h1 className="mt-4 text-h2 text-ink">{c.toGoogle.heading}</h1>
              <p className="mt-2 text-body text-ink-soft">{c.toGoogle.body}</p>
              <a href={googleUrl} className="mt-6 inline-block text-small font-semibold text-ink underline">
                {c.toGoogle.fallback}
              </a>
            </div>
          )}

          {step === "feedback" && (
            <div>
              <div className="flex items-center justify-between">
                <Stars n={rating} small />
                <button
                  type="button"
                  onClick={() => {
                    setRating(0);
                    setStep("ask");
                  }}
                  className="text-small font-semibold text-ink-soft underline"
                >
                  {c.feedback.changeRating}
                </button>
              </div>
              <h1 className="mt-4 text-h2 text-ink">{c.feedback.heading}</h1>
              <p className="mt-2 text-body text-ink-soft">{c.feedback.sub}</p>

              <form onSubmit={submit} className="mt-6 space-y-4">
                <Field label={c.feedback.message}>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    maxLength={3000}
                    placeholder={c.feedback.messagePlaceholder}
                    className={input}
                  />
                </Field>
                <Field label={c.feedback.name}>
                  <input name="name" maxLength={80} autoComplete="name" className={input} />
                </Field>
                <Field label={c.feedback.contact}>
                  <input name="contact" maxLength={120} autoComplete="email" className={input} />
                </Field>
                {/* Honeypot: hidden from people, filled by bots. */}
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                {error && <p className="text-small text-ink">{c.feedback.error}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-full bg-[var(--accent)] px-6 py-3.5 text-body font-semibold text-[var(--accent-ink)] transition-opacity disabled:opacity-60"
                >
                  {sending ? c.feedback.sending : c.feedback.submit}
                </button>
              </form>

              <p className="mt-6 border-t border-line pt-5 text-center text-small text-ink-soft">
                {c.feedback.googleLead}{" "}
                <a href={googleUrl} className="font-semibold text-ink underline">
                  {c.feedback.googleLink}
                </a>
              </p>
            </div>
          )}

          {step === "thanks" && (
            <div className="text-center" aria-live="polite">
              <h1 className="text-h2 text-ink">{c.thanks.heading}</h1>
              <p className="mt-2 text-body text-ink-soft">{c.thanks.body}</p>
            </div>
          )}
        </div>
      </div>
      <p className="mt-6 text-small text-ink-soft">{c.footer}</p>
    </main>
  );
}

const input =
  "w-full rounded-sm border border-line bg-white px-3.5 py-3 text-body text-ink placeholder:text-ink-soft/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-small font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

function Stars({ n, small }: { n: number; small?: boolean }) {
  return (
    <div className={cn("flex gap-0.5", !small && "justify-center")} aria-label={c.ask.starLabel(n)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={small ? "size-5" : "size-8"}
          strokeWidth={1.75}
          color={i <= n ? STAR : "#C5CBD6"}
          fill={i <= n ? STAR : "transparent"}
        />
      ))}
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { growth } from "@/content/copy";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * The /growth ask: one button that opens a two-step card. Step 1 is the
 * revenue band, step 2 first name, mobile and business. Sending it
 * records the lead in GHL (`/api/growth/lead`) and then goes to /demo
 * with the calendar prefilled, so the call gets booked while they're
 * still here.
 *
 * Everyone goes through to the calendar whatever band they pick: there
 * is no cut-off, so the card never says "you qualify". Without
 * JavaScript the button is a plain link to /demo.
 */
type Revenue = (typeof growth.quiz.revenue.options)[number];

const PHONE = /^[+0-9() .-]{7,20}$/;

export function GrowthQuiz({ id }: { id: string }) {
  const copy = growth.quiz;
  const router = useRouter();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [revenue, setRevenue] = useState<Revenue | null>(null);
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [errors, setErrors] = useState<{ firstName?: string; phone?: string; businessName?: string }>({});
  const [sending, setSending] = useState(false);

  const open = () => {
    track("quiz_started", { section: "growth_hero" });
    track("cta_click", { cta: copy.cta, section: "growth_hero" });
    setStep(1);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!firstName.trim()) next.firstName = copy.details.errors.firstName;
    if (!PHONE.test(phone.trim()) || phone.replace(/\D/g, "").length < 10) {
      next.phone = copy.details.errors.phone;
    }
    if (!businessName.trim()) next.businessName = copy.details.errors.business;
    setErrors(next);
    if (next.firstName || next.phone || next.businessName || !revenue) return;

    setSending(true);
    try {
      await fetch("/api/growth/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          phone: phone.trim(),
          businessName: businessName.trim(),
          revenue,
        }),
      });
    } catch {
      // Forward regardless: the booking captures their details too.
    }
    track("lead_submitted", { revenue });
    const params = new URLSearchParams({ fn: firstName.trim(), phone: phone.trim() });
    router.push(`/demo?${params.toString()}`);
  };

  return (
    <div id={id} className="mx-auto w-full max-w-[600px] scroll-mt-6">
      {step === 0 ? (
        <a
          href="/demo"
          onClick={(e) => {
            e.preventDefault();
            open();
          }}
          className="group flex w-full flex-col items-center justify-center rounded-md bg-fynd-blue px-6 py-4 text-white shadow-blue transition-all duration-150 ease-fynd hover:-translate-y-px hover:bg-[#3F4DF0]"
        >
          <span className="flex items-center gap-2 text-h3">
            {copy.cta}
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-[3px]"
            />
          </span>
          <span className="mt-0.5 text-small text-white/80">{copy.ctaNote}</span>
        </a>
      ) : (
        <div className="rounded-md border border-line bg-white p-5 text-left shadow-md sm:p-7">
          <div className="h-1.5 overflow-hidden rounded-full bg-fynd-gray">
            <div
              className="h-full rounded-full bg-fynd-blue transition-[width] duration-250 ease-fynd"
              style={{ width: step === 1 ? "50%" : "100%" }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="-ml-1 flex items-center gap-0.5 text-small font-semibold text-fynd-blue hover:underline"
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                {copy.back}
              </button>
            ) : (
              <span />
            )}
            <span className="text-small text-ink-soft">{copy.step(step)}</span>
          </div>

          {step === 1 ? (
            <fieldset className="mt-2">
              <legend className="sr-only">{copy.revenue.legend}</legend>
              <h2 className="text-center text-h3 text-ink sm:text-h2">{copy.revenue.question}</h2>
              <div className="mt-5 grid gap-2.5">
                {copy.revenue.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setRevenue(option);
                      setStep(2);
                    }}
                    className={cn(
                      "flex h-13 items-center justify-center gap-1.5 rounded-sm border-[1.5px] text-body font-semibold text-ink transition-colors duration-150",
                      revenue === option
                        ? "border-fynd-blue bg-fynd-blue/8"
                        : "border-line hover:border-fynd-blue hover:bg-fynd-blue/5",
                    )}
                  >
                    {option}
                    <span className="text-small text-ink-soft">{copy.revenue.suffix}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <form onSubmit={submit} noValidate className="mt-2">
              <h2 className="text-center text-h3 text-ink sm:text-h2">{copy.details.heading}</h2>
              <div className="mt-5 grid gap-4">
                <Field
                  id="growth-first-name"
                  label={copy.details.firstName}
                  placeholder={copy.details.firstNamePlaceholder}
                  value={firstName}
                  onChange={setFirstName}
                  autoComplete="given-name"
                  error={errors.firstName}
                />
                <Field
                  id="growth-phone"
                  label={copy.details.phone}
                  placeholder={copy.details.phonePlaceholder}
                  value={phone}
                  onChange={setPhone}
                  autoComplete="tel"
                  type="tel"
                  inputMode="tel"
                  error={errors.phone}
                />
                <Field
                  id="growth-business"
                  label={copy.details.business}
                  placeholder={copy.details.businessPlaceholder}
                  value={businessName}
                  onChange={setBusinessName}
                  autoComplete="organization"
                  error={errors.businessName}
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="group mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-sm bg-fynd-blue text-body font-semibold text-white transition-all duration-150 ease-fynd hover:-translate-y-px hover:bg-[#3F4DF0] hover:shadow-blue disabled:opacity-60"
              >
                {sending ? copy.details.submitting : copy.details.submit}
                {!sending && (
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]"
                  />
                )}
              </button>
              <p className="mt-3 text-center text-micro font-normal normal-case tracking-normal text-ink-soft">
                {copy.details.consent}
              </p>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  error,
  onChange,
  ...input
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  autoComplete: string;
  type?: string;
  inputMode?: "tel";
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-small font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        {...input}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "mt-1.5 h-12 w-full rounded-sm border bg-fynd-gray px-4 text-body text-ink placeholder:text-ink-soft/70 focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-fynd-blue/40",
          error ? "border-fynd-orange" : "border-line",
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-small text-ink">
          <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-full bg-fynd-orange" />
          {error}
        </p>
      )}
    </div>
  );
}

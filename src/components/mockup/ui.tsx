/* eslint-disable @next/next/no-img-element -- Google photo URLs are short-lived and already sized; next/image would proxy them through the image CDN for nothing. */
import type { ReactNode } from "react";
import { Star } from "lucide-react";
import type { PlacePhoto } from "@/lib/mockup/places";

/** Small pieces shared by every mockup page. */

export const NAVY = "#0B132B";

export const Container = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
);

export const Stars = ({ value, className = "size-4" }: { value: number; className?: string }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Star
        key={i}
        className={`${className} ${i < Math.round(value) ? "fill-[#FBBC04] text-[#FBBC04]" : "fill-transparent text-current opacity-30"}`}
        strokeWidth={1.75}
        aria-hidden
      />
    ))}
  </span>
);

export const telHref = (e164: string) => `tel:${e164}`;

/** Accent panel that stands in for a photo the business doesn't have. */
export const PhotoPlaceholder = ({ className = "" }: { className?: string }) => (
  <div
    aria-hidden
    className={className}
    style={{
      backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.14) 1px, transparent 0), linear-gradient(135deg, var(--accent-deep), ${NAVY})`,
      backgroundSize: "22px 22px, cover",
    }}
  />
);

export const Photo = ({
  photo,
  alt,
  className = "",
  priority = false,
  sizes,
}: {
  photo: PlacePhoto;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) => (
  <img
    src={photo.url}
    alt={alt}
    sizes={sizes}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"}
    decoding="async"
    referrerPolicy="no-referrer"
    className={`object-cover ${className}`}
  />
);

export const Attribution = ({ photo, className = "" }: { photo?: PlacePhoto; className?: string }) =>
  photo?.attribution ? (
    <span className={`text-[11px] leading-tight ${className}`}>
      Photo:{" "}
      {photo.attributionUri ? (
        <a href={photo.attributionUri} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
          {photo.attribution}
        </a>
      ) : (
        photo.attribution
      )}
    </span>
  ) : null;

export const SectionHeading = ({ eyebrow, title, center = false }: { eyebrow?: string; title: string; center?: boolean }) => (
  <div className={center ? "text-center" : ""}>
    {eyebrow && <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--accent-text)">{eyebrow}</p>}
    <h2 className="mt-2 text-3xl font-bold tracking-tight text-balance text-[#0B132B] sm:text-4xl">{title}</h2>
  </div>
);

export const primaryBtn =
  "inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-(--accent) px-6 text-base font-semibold text-(--accent-ink) shadow-lg shadow-black/10 transition hover:brightness-95";

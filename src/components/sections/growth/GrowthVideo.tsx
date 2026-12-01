"use client";

import { useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import { growth } from "@/content/copy";
import { track } from "@/lib/analytics";

/**
 * The hero video on /growth: muted autoplay with a "tap to unmute" pill,
 * the reference page's pattern. The first unmute restarts it from the top
 * so nobody hears the pitch from the middle.
 *
 * The VSL is public/Fynd-VSL.mp4 (Luke, Dec 1, 2026), its poster a still
 * from 0:03. NEXT_PUBLIC_GROWTH_VIDEO_SRC / _POSTER override them (an .mp4
 * URL or a /public path); set the SRC to an empty string and the frame
 * falls back to the same-size placeholder.
 */
const DEFAULT_SRC = "/Fynd-VSL.mp4";
const DEFAULT_POSTER = "/Fynd-VSL-poster.webp";

export function GrowthVideo() {
  const src = process.env.NEXT_PUBLIC_GROWTH_VIDEO_SRC ?? DEFAULT_SRC;
  const poster = process.env.NEXT_PUBLIC_GROWTH_VIDEO_POSTER ?? DEFAULT_POSTER;
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);

  if (!src) return <VideoPlaceholder />;

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (muted && !started) {
      video.currentTime = 0;
      setStarted(true);
      track("vsl_play", { section: "growth_hero" });
    }
    video.muted = !muted;
    setMuted(!muted);
    void video.play().catch(() => {});
  };

  return (
    <div className="relative aspect-video overflow-hidden rounded-md border border-line bg-navy shadow-lg">
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop={!started}
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        className={
          muted
            ? "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-navy/80 px-4 py-2.5 text-small font-semibold text-white ring-1 ring-white/15 backdrop-blur transition-colors duration-150 hover:bg-navy"
            : "absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-navy/70 text-white ring-1 ring-white/15 transition-colors duration-150 hover:bg-navy"
        }
      >
        {muted ? (
          <>
            <VolumeX aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            {growth.hero.unmute}
          </>
        ) : (
          <>
            <Volume2 aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            <span className="sr-only">{growth.hero.mute}</span>
          </>
        )}
      </button>
    </div>
  );
}

/** The VSL's frame until there's a video: the same 16:9 box, so nothing shifts when it arrives. */
function VideoPlaceholder() {
  return (
    <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-md bg-navy shadow-lg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-grad-mesh opacity-25 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/5"
      >
        <Play className="ml-1 h-7 w-7 text-white/72" strokeWidth={1.75} />
      </span>
      <p className="relative mt-3 text-small text-white/72">{growth.hero.placeholder}</p>
    </div>
  );
}

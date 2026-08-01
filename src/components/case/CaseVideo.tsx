"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Case-study video: poster-first, IntersectionObserver-gated loop playback,
 * preload="none", muted/playsinline. Optional full version swaps in on click.
 * Reduced motion: poster only, explicit play control.
 */
export function CaseVideo({
  loopSrc,
  fullSrc,
  poster,
  label,
}: {
  loopSrc: string;
  fullSrc?: string;
  poster: string;
  label: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"loop" | "full">("loop");
  const reduced = useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reduced, mode]);

  const showFull = (): void => {
    setMode("full");
    requestAnimationFrame(() => {
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        // The launching button unmounts — keyboard focus lands on the player.
        video.focus();
        void video.play().catch(() => undefined);
      }
    });
  };

  return (
    <figure className="relative overflow-hidden" data-reveal="media" aria-label={label}>
      <video
        ref={videoRef}
        src={mode === "full" && fullSrc ? fullSrc : loopSrc}
        poster={poster}
        muted={mode === "loop"}
        loop={mode === "loop"}
        playsInline
        preload="none"
        controls={mode === "full" || reduced}
        className="aspect-video w-full object-cover"
      />
      {fullSrc && mode === "loop" ? (
        <span className="absolute bottom-4 right-4">
          <button
            type="button"
            onClick={showFull}
            className="bracket-link cursor-pointer bg-[var(--ink)]/80 text-[var(--bone)]"
          >
            play full film
          </button>
        </span>
      ) : null}
    </figure>
  );
}

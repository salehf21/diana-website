"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import { appStore } from "@/lib/store";
import { authored } from "@/data/assets";
import { createStitchRaster } from "@/motion/stitch";
import { onWidthResize } from "@/motion/width-resize";
import { prefersReducedMotion } from "@/motion/tokens";

/**
 * Home hero medium (DESIGN_REVISIONS §6/§7): the Wadi Rum feast photograph
 * rendered THROUGH the stitch raster — a halftone of four-pointed stars, one
 * per cell, sized by the photograph's own luminance. On intro it settles at
 * p≈0.12 (almost pure stars); scrolling the hero resolves it toward
 * photography. Reduced motion: static photograph at p=1.
 */
export function HeroStitch() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = prefersReducedMotion();
    // Transparent ground: the liquid stitch field sits directly underneath in
    // the hero, and an opaque fill would hide it completely. The section's own
    // [data-bg="dark"] provides the ink behind both layers.
    const raster = createStitchRaster(host, authored("hero-zad-feast", 1280), {
      ground: null,
      // Near-black: the star mat is the image, not a tint over it.
      thread: "#080806",
      cellPx: 26,
    });

    const state = { intro: 0, scroll: 0 };
    const draw = (): void =>
      raster.draw(Math.min(1, reduced ? 1 : state.intro * 0.12 + state.scroll * 0.88));

    let st: ScrollTrigger | null = null;
    let unsubIntro: (() => void) | null = null;
    let unsubResize: (() => void) | null = null;

    void raster.ready.then(() => {
      draw();
      unsubResize = onWidthResize(() => raster.resize());
      if (reduced) return;
      // Intro: stitches pop the picture in once the loader opens.
      unsubIntro = appStore.subscribe((s) => {
        if (!s.introDone) return;
        unsubIntro?.();
        gsap.to(state, { intro: 1, duration: 1.6, ease: "power2.out", onUpdate: draw });
      });
      st = ScrollTrigger.create({
        trigger: host,
        start: "top top",
        end: "bottom 20%",
        scrub: 0.4,
        onUpdate: (self) => {
          state.scroll = self.progress;
          draw();
        },
      });
    });

    return () => {
      st?.kill();
      unsubIntro?.();
      unsubResize?.();
      raster.destroy();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0"
      role="img"
      aria-label="Communal meal laid on kilims amid Wadi Rum desert cliffs, rendered as a field of small stars resolving into photography"
    />
  );
}

"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

import { T } from "@/i18n/T";
import { appStore, patchState } from "@/lib/store";
import { lockScroll, unlockScroll } from "@/motion/lenis";
import { createStitchWipe, loadMotif } from "@/motion/stitch";
import { DUR, prefersReducedMotion } from "@/motion/tokens";

/**
 * Loader (docs/PORTFOLIO_ARCHITECTURE.md scene 1): bone ground, wordmark,
 * mono percent gated on REAL critical assets (motif + hero image + fonts).
 * Exit: the stitch wipe sits pre-covered UNDER the text; text fades, then the
 * wipe pops open cell by cell in motif order, revealing the page.
 * Return visits (sessionStorage) get the short version. Never holds the site
 * hostage: 6 s hard fallback. Reduced motion: quick fade.
 */

const CRITICAL_IMAGES = ["/assets/authored/hero-zad-feast-1280.webp"];
const HARD_FALLBACK_MS = 6000;
const MIN_DISPLAY_MS = 900;

export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const wipeHostRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(() => appStore.get().introDone);

  useEffect(() => {
    if (appStore.get().introDone) return;
    const root = rootRef.current;
    const wipeHost = wipeHostRef.current;
    if (!root || !wipeHost) return;

    lockScroll();
    const reduced = prefersReducedMotion();
    const returning = sessionStorage.getItem("diana-visited") === "1";
    sessionStorage.setItem("diana-visited", "1");
    const started = performance.now();

    const wipe = createStitchWipe(wipeHost, {
      color: "#f2ede4",
      thread: "#a34a24",
      cellPx: 38,
      direction: -1,
    });
    wipe.canvas.style.position = "absolute";
    wipe.draw(1);

    // Real progress: fonts + motif + critical images, equally weighted.
    const steps: Promise<unknown>[] = [
      document.fonts.ready,
      loadMotif(),
      ...CRITICAL_IMAGES.map((src) => {
        const img = new Image();
        img.src = src;
        return img.decode().catch(() => undefined);
      }),
    ];
    let done = 0;
    const display = { p: 0 };
    const render = (): void => {
      if (percentRef.current) {
        percentRef.current.textContent = `${String(Math.round(display.p * 100)).padStart(2, "0")}%`;
      }
    };
    const tickTo = (target: number): void => {
      gsap.to(display, {
        p: Math.max(display.p, target),
        duration: 0.5,
        ease: "power2.out",
        onUpdate: render,
      });
    };
    render();
    for (const step of steps) {
      void step.then(() => {
        done += 1;
        patchState(appStore, { loadProgress: done / steps.length });
        tickTo((done / steps.length) * 0.99);
      });
    }

    let exited = false;
    const exit = (): void => {
      if (exited) return;
      exited = true;
      patchState(appStore, { assetsReady: true });
      gsap.killTweensOf(display);
      display.p = 1;
      render();

      const tl = gsap.timeline({
        onComplete: () => {
          unlockScroll();
          setGone(true);
          wipe.destroy();
        },
      });
      const speed = reduced ? 0.15 : 1;
      tl.to(root.querySelectorAll("[data-loader-text]"), {
        opacity: 0,
        y: reduced ? 0 : -24,
        duration: DUR.s * speed,
        ease: "power2.in",
        stagger: 0.05 * speed,
      });
      // Hero intro starts stitching WHILE the wipe opens — one continuous
      // reveal instead of blank-bone-then-restitch (QA loader finding).
      tl.call(() => patchState(appStore, { introDone: true }));
      const proxy = { p: 1 };
      tl.to(proxy, {
        p: 0,
        duration: (returning ? DUR.m : DUR.l) * speed,
        ease: "power2.inOut",
        onUpdate: () => wipe.draw(proxy.p),
      });
      tl.set(root, { pointerEvents: "none" });
    };

    const ready = Promise.all(steps);
    const minWait = new Promise((r) =>
      setTimeout(r, returning || reduced ? 150 : MIN_DISPLAY_MS - (performance.now() - started)),
    );
    void Promise.all([ready, minWait]).then(exit);
    const fallback = setTimeout(exit, HARD_FALLBACK_MS);

    return () => {
      clearTimeout(fallback);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: "var(--z-loader)" }}
      aria-hidden="true"
    >
      <div ref={wipeHostRef} className="absolute inset-0" />
      <div className="relative flex flex-col items-center gap-6" data-loader-text>
        <p className="display text-center" style={{ fontSize: "var(--display-m)", color: "var(--ink)" }}>
          Diana Habashneh
        </p>
        {/* One language, the reader's. The Arabic tagline used to sit under the
            Latin wordmark in every session regardless of the chosen language,
            which made the very first frame of the site a bilingual collage. */}
        <p className="meta text-center" style={{ color: "var(--rust)" }}>
          <T en="Art · Design" ar="فن · تصميم" />
        </p>
      </div>
      <span
        ref={percentRef}
        data-loader-text
        className="meta absolute bottom-8 left-1/2 -translate-x-1/2"
        style={{ color: "var(--ink)" }}
      />
    </div>
  );
}

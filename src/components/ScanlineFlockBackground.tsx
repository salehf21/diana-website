"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import {
  createScanlineFlock,
  FLOCK_COLOURS,
  paintStaticFlock,
  type FlockTuning,
  type ScanlineFlockHandle,
} from "@/motion/scanline-flock";
import { prefersReducedMotion } from "@/motion/tokens";
import { onWidthResize } from "@/motion/width-resize";

/**
 * The scanline flock, mounted behind a section's content.
 *
 * Reusable by design — every colour, density and motion value is a prop — but
 * used on one page. A background this present becomes wallpaper the moment it
 * appears twice.
 *
 * The canvas is `pointer-events: none` at z-index 0 and the section's content
 * sits above it in normal flow, so links, the CV download and the email
 * address stay clickable and keyboard-reachable.
 */
export function ScanlineFlockBackground({
  ink = FLOCK_COLOURS.ink,
  line = FLOCK_COLOURS.line,
  tuning,
  populationScale = 1,
  className = "absolute inset-0 overflow-hidden",
  style,
}: {
  ink?: string;
  line?: string;
  /** Scales the instance counts for this placement. */
  populationScale?: number;
  /** The host box. Use it to confine the scene to part of a section. */
  className?: string;
  /** Typically a mask-image, so a confined box has no visible edge. */
  style?: React.CSSProperties;
  /**
   * Overrides for FLOCK_TUNING. Must be referentially stable — a module-level
   * constant, not an inline object literal. It is an effect dependency, and a
   * new identity every render would rebuild the WebGL context each render.
   */
  tuning?: Partial<FlockTuning>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let handle: ScanlineFlockHandle | null = null;
    let staticCanvas: HTMLCanvasElement | null = null;
    let observer: IntersectionObserver | null = null;
    let trigger: ScrollTrigger | null = null;
    let introTween: gsap.core.Tween | null = null;
    let unsubResize: (() => void) | null = null;

    const mountStatic = (): void => {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
      host.appendChild(canvas);
      staticCanvas = canvas;
      paintStaticFlock(canvas, { ink, line, tuning });
      unsubResize = onWidthResize(() => paintStaticFlock(canvas, { ink, line, tuning }));
    };

    if (prefersReducedMotion()) {
      mountStatic();
    } else {
      handle = createScanlineFlock(host, { ink, line, tuning, populationScale });
      if (!handle) {
        mountStatic();
      } else {
        const live = handle;
        gsap.registerPlugin(ScrollTrigger);
        trigger = ScrollTrigger.create({
          trigger: host,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => live.setScroll(self.progress),
        });

        const intro = { p: 0 };
        let introStarted = false;
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.some((e) => e.isIntersecting);
            live.setActive(visible);
            if (visible && !introStarted) {
              introStarted = true;
              // The scene resolves rather than fades: uIntroProgress gates the
              // column survival threshold, so the flock assembles out of lines.
              introTween = gsap.to(intro, {
                p: 1,
                duration: 2.1,
                ease: "power2.out",
                onUpdate: () => live.setIntro(intro.p),
              });
            }
          },
          { rootMargin: "160px 0px" },
        );
        observer.observe(host);
      }
    }

    return () => {
      introTween?.kill();
      trigger?.kill();
      observer?.disconnect();
      unsubResize?.();
      handle?.dispose();
      staticCanvas?.remove();
    };
  }, [ink, line, tuning, populationScale]);

  return <div ref={hostRef} aria-hidden="true" className={className} style={style} />;
}

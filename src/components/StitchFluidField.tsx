"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import {
  createStitchFluid,
  paintStaticStitchField,
  STITCH_FIELD_COLOURS,
  type StitchFieldTuning,
  type StitchFluidHandle,
} from "@/motion/stitch-fluid";
import { prefersReducedMotion } from "@/motion/tokens";
import { onWidthResize } from "@/motion/width-resize";

/**
 * The liquid stitch field, mounted behind a section's content.
 *
 * It is deliberately used ONCE on the site — the home hero, where it is the
 * ground the Wadi Rum photograph's own stitches are sewn into. Repeating it
 * would turn the site's signature mark into wallpaper, which is exactly the
 * failure mode docs/AI_AESTHETIC_AUDIT.md exists to prevent.
 *
 * The canvas is `pointer-events: none` and sits at z-index 0; the section's
 * own content sits above it in the normal flow, so nothing here can intercept
 * a click, a focus ring or a link.
 */
export function StitchFluidField({
  ink = STITCH_FIELD_COLOURS.ink,
  mark = STITCH_FIELD_COLOURS.mark,
  field,
  opaque = true,
  className = "absolute inset-0 overflow-hidden",
}: {
  ink?: string;
  mark?: string;
  /** false leaves the ground transparent so another layer can sit under it. */
  opaque?: boolean;
  className?: string;
  /**
   * Overrides for STITCH_FIELD_TUNING. Must be referentially stable — a
   * module-level constant, not an inline object literal. It is an effect
   * dependency, and a new identity every render would tear down and rebuild
   * the WebGL context on every render.
   */
  field?: Partial<StitchFieldTuning>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let handle: StitchFluidHandle | null = null;
    let staticCanvas: HTMLCanvasElement | null = null;
    let observer: IntersectionObserver | null = null;
    let trigger: ScrollTrigger | null = null;
    let introTween: gsap.core.Tween | null = null;
    let unsubResize: (() => void) | null = null;

    /** Reduced motion, no WebGL2, or no float targets: one high-quality frame. */
    const mountStatic = (): void => {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
      host.appendChild(canvas);
      staticCanvas = canvas;
      paintStaticStitchField(canvas, { ink, mark, field });
      // Width-only: a mobile URL bar collapsing changes the height and must
      // not trigger a full repaint.
      unsubResize = onWidthResize(() => paintStaticStitchField(canvas, { ink, mark, field }));
    };

    if (prefersReducedMotion()) {
      mountStatic();
    } else {
      handle = createStitchFluid(host, { ink, mark, field, opaque });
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
            // Off-screen the render loop is detached from gsap.ticker
            // entirely — no RAF cost at all while the section is not in view.
            live.setActive(visible);
            if (visible && !introStarted) {
              introStarted = true;
              introTween = gsap.to(intro, {
                p: 1,
                duration: 1.5,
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
  }, [ink, mark, field, opaque]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}

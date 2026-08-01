/**
 * Motion tokens — the single vocabulary every animation draws from.
 * Durations/eases derive from the Son Daven register (docs/REFERENCE_WEIGHT_MATRIX.md);
 * pacing discipline from Olha (nothing over 1.5 s except the loader exit).
 */

export const DUR = {
  s: 0.4,
  m: 0.8,
  l: 1.2,
  xl: 1.5,
} as const;

export const STAGGER = 0.08;

/** cubic-bezier strings for CSS + gsap CustomEase-free usage. */
export const EASE = {
  /** Structural moves, stitch wipes. */
  inOut: "cubic-bezier(0.76, 0, 0.24, 1)",
  /** Reveals / entrances. */
  out: "cubic-bezier(0.25, 1, 0.5, 1)",
  /** Hides / exits. */
  in: "cubic-bezier(0.5, 0, 0.75, 0)",
} as const;

/** gsap-native equivalents (avoid the Club CustomEase plugin). */
export const GSAP_EASE = {
  inOut: "power3.inOut",
  out: "power3.out",
  in: "power3.in",
  soft: "power2.out",
} as const;

/** Breakpoint below which scrub-heavy desktop choreography stands down. */
export const MOTION_BREAKPOINT = 1024;

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isDesktopMotion = (): boolean =>
  typeof window !== "undefined" && window.innerWidth >= MOTION_BREAKPOINT;

import { ScanlineFlockBackground } from "@/components/ScanlineFlockBackground";
import type { FlockTuning } from "@/motion/scanline-flock";

/**
 * The scanline flock, placed per page.
 *
 * The scene itself is one system (motion/scanline-flock.ts). What changes here
 * is where it is allowed to be and how much of it there is — because a
 * background that arrives identically on six pages stops being composition and
 * becomes a template, which is the failure docs/AI_AESTHETIC_AUDIT.md exists
 * to prevent.
 *
 * Every variant is confined to a box that avoids the reading column, and every
 * box carries a mask so it fades out rather than ending on an edge. None of
 * them is full-bleed, and none of them sits behind a title or a project image.
 *
 * Home has no variant on purpose: the liquid stitch field is the hero there,
 * and two signature systems on one page cancel each other out.
 */

export type FlockVariant = "design" | "art" | "about" | "contact" | "case-dark" | "case-light";

interface Variant {
  ink: string;
  line: string;
  /** Host box — always a fraction of the section, never the whole of it. */
  className: string;
  /** Mask so the confined box has no visible edge. */
  mask: string;
  populationScale: number;
  tuning: Partial<FlockTuning>;
}

/* Two palettes from the site's own tokens. On the bone sections the ground is
   bone and the marks darken toward kilim sand, so the same system reads as
   pencil on paper instead of light in a dark room. */
const DARK_INK = "#1a1614";
const DARK_LINE = "#aa9a7a";
const LIGHT_INK = "#f2ede4";
const LIGHT_LINE = "#9a8a6c";

const VARIANTS: Record<FlockVariant, Variant> = {
  /**
   * Design index — the busiest page, so the quietest scene. A narrow column on
   * the right of the header, high in the frame, small and quick: it reads as
   * registration marks running past, not as a sky.
   */
  design: {
    ink: LIGHT_INK,
    line: LIGHT_LINE,
    className: "pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] overflow-hidden lg:block",
    mask: "linear-gradient(to left, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)",
    populationScale: 0.42,
    tuning: {
      substrateSparsity: 0.5,
      formColumns: [24, 10],
      formRows: [18, 8],
      focal: 3,
      depthRange: [0.35, 5.4],
      span: [3.4, -1.6],
      vanish: [-0.05, 0.12],
      crossingSeconds: 32,
      parallax: 0.18,
      fogDensity: 0.86,
      grain: 0.026,
      vignette: 0,
      pointerStrength: 0.55,
    },
  },

  /**
   * Art index — the opposite register. Fewer forms, larger, slower, deeper,
   * drifting low and wide. Art is where the work is allowed to be atmospheric.
   */
  art: {
    ink: LIGHT_INK,
    line: LIGHT_LINE,
    className: "pointer-events-none absolute inset-x-0 bottom-0 hidden h-[62%] overflow-hidden md:block",
    mask: "linear-gradient(to top, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)",
    populationScale: 0.5,
    tuning: {
      substrateSparsity: 0.42,
      formColumns: [34, 12],
      formRows: [24, 10],
      focal: 2.1,
      depthRange: [0.18, 4],
      span: [4.2, -2.8],
      vanish: [-0.28, -0.06],
      crossingSeconds: 42,
      flapRate: 0.85,
      parallax: 0.34,
      fogDensity: 0.6,
      grain: 0.03,
      vignette: 0,
      pointerStrength: 0.7,
    },
  },

  /**
   * About — the most text-dense page on the site, so the scene sits in the top
   * band only, above the reading column, and is nearly still.
   */
  about: {
    ink: LIGHT_INK,
    line: LIGHT_LINE,
    className: "pointer-events-none absolute inset-x-0 top-0 hidden h-[46%] overflow-hidden md:block",
    mask: "linear-gradient(to bottom, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)",
    populationScale: 0.34,
    tuning: {
      substrateSparsity: 0.34,
      formColumns: [22, 9],
      formRows: [16, 7],
      focal: 3.4,
      depthRange: [0.4, 6],
      span: [3.2, -1.2],
      vanish: [0.02, 0.24],
      crossingSeconds: 48,
      flapRate: 0.7,
      parallax: 0.12,
      fogDensity: 0.92,
      grain: 0.022,
      vignette: 0,
      pointerStrength: 0.4,
    },
  },

  /**
   * Contact — the one full-bleed placement, and the page the scene was
   * composed for: a city, a clock, an address, and a migration crossing them.
   */
  contact: {
    ink: DARK_INK,
    line: DARK_LINE,
    className: "absolute inset-0 overflow-hidden",
    mask: "none",
    populationScale: 1,
    tuning: {},
  },

  /**
   * Case pages — the strictest placement. Project images are the subject; the
   * scene is a thin band in the header only, above the first plate, and never
   * appears again down the page.
   */
  "case-dark": {
    ink: DARK_INK,
    line: DARK_LINE,
    className: "pointer-events-none absolute inset-x-0 top-0 hidden h-[34svh] overflow-hidden md:block",
    mask: "linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)",
    populationScale: 0.3,
    tuning: {
      substrateSparsity: 0.3,
      formColumns: [26, 10],
      focal: 2.6,
      depthRange: [0.3, 5],
      span: [3.6, -1.8],
      vanish: [-0.12, 0.16],
      crossingSeconds: 38,
      parallax: 0.14,
      fogDensity: 0.78,
      grain: 0.028,
      vignette: 0,
      pointerStrength: 0.5,
    },
  },

  "case-light": {
    ink: LIGHT_INK,
    line: LIGHT_LINE,
    className: "pointer-events-none absolute inset-x-0 top-0 hidden h-[34svh] overflow-hidden md:block",
    mask: "linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)",
    populationScale: 0.3,
    tuning: {
      substrateSparsity: 0.3,
      formColumns: [26, 10],
      focal: 2.6,
      depthRange: [0.3, 5],
      span: [3.6, -1.8],
      vanish: [-0.12, 0.16],
      crossingSeconds: 38,
      parallax: 0.14,
      fogDensity: 0.86,
      grain: 0.024,
      vignette: 0,
      pointerStrength: 0.5,
    },
  },
};

export function PageFlock({ variant }: { variant: FlockVariant }) {
  const v = VARIANTS[variant];
  return (
    <ScanlineFlockBackground
      ink={v.ink}
      line={v.line}
      tuning={v.tuning}
      populationScale={v.populationScale}
      className={v.className}
      style={
        v.mask === "none"
          ? undefined
          : { maskImage: v.mask, WebkitMaskImage: v.mask }
      }
    />
  );
}

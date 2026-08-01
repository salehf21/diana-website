/**
 * The stitch fluid field — the site's one liquid section.
 *
 * The shapes under the liquid are four-pointed stars, on the grid the
 * cross-stitches used to sit on. The mark changed; the field did not. A star
 * here is the same cell with its ink pulled from the diagonals onto the axes,
 * so the pointer still drags through it like a needle through slack cloth —
 * and because the flow squeezes the intra-cell coordinate rather than the
 * shape, a star smears into a comet along the current with no extra code.
 *
 * The lattice is procedural — a signed-distance star (motion/star.ts) evaluated
 * at three blended scales — so it is resolution-independent, has no tile seams,
 * and costs one texture fetch (the displacement field) per pixel.
 *
 * Pipeline per frame:
 *   fluid.step()  advection · vorticity · pressure · dissipation  (motion/fluid.ts)
 *   display       star lattice, UV warped by the advected displacement field
 *
 * Fallbacks: no WebGL2, no float render targets, or prefers-reduced-motion all
 * land on `paintStaticStitchField`, a 2D-canvas render of the same lattice.
 */

import gsap from "gsap";

import {
  cappedDpr,
  createGL,
  createPass,
  detectQuality,
  drawFullscreen,
  GLSL_NOISE,
  hexToRgb,
  renderTo,
  type FieldQuality,
  type GLHandle,
  type Pass,
} from "./gl";
import {
  createFluidField,
  FLUID_TUNING,
  FLUID_TUNING_FLOW,
  type FluidField,
  type FluidTuning,
} from "./fluid";
import { GLSL_STAR, starPath } from "./star";

/* ------------------------------------------------------------- tuning ----- */

export interface StitchFieldTuning {
  /** Stars across the short axis at the middle of the three scales. */
  gridScale: number;
  /**
   * How far the soft halo carries past a star's edge, in cell units.
   *
   * This was the X's stroke half-width. The name is kept because the tuning
   * object is the field's frozen animation configuration and is passed in from
   * the page; what it controls now is the bloom that makes a star read as a
   * point of light rather than as a cut-out shape. The two are the same order
   * of magnitude, so the values the field was tuned with still hold.
   */
  thickness: number;
  /** Tip radius from the cell centre, in cell units (0.5 = touching edges). */
  arm: number;
  /** How far the displacement field pushes the lattice's UV. */
  displacementStrength: number;
  /** How hard the marks elongate along the flow direction. */
  stretch: number;
  /** Fraction of cells left empty in the sparsest zones. */
  densityFloor: number;
  /** Fraction of cells left empty in the densest zones. */
  densityCeiling: number;
  /** Amplitude of the always-on organic drift, in q units. */
  idleDrift: number;
  /** Film grain amplitude, added in linear colour. */
  grain: number;
}

export const STITCH_FIELD_TUNING: StitchFieldTuning = {
  gridScale: 19,
  thickness: 0.055,
  arm: 0.31,
  // In q units, where one cell is 1/gridScale ≈ 0.053. Peak displacement runs
  // about 0.2, so this pushes the lattice a little over two cells at the head
  // of a fast stroke — enough to read as liquid, short of tearing the grid.
  displacementStrength: 0.78,
  stretch: 18,
  densityFloor: 0.5,
  densityCeiling: 0.02,
  idleDrift: 0.012,
  grain: 0.016,
};

/** Warm dark ground and the muted dusty rose thread, from the site's tokens. */
export const STITCH_FIELD_COLOURS = {
  ink: "#1a1614",
  mark: "#c9a09a",
} as const;

const QUALITY: Record<FieldQuality, { tuning: FluidTuning; dpr: number }> = {
  high: { tuning: FLUID_TUNING, dpr: 1.75 },
  mid: {
    tuning: { ...FLUID_TUNING, simResolution: 96, displacementResolution: 192, pressureIterations: 12 },
    dpr: 1.5,
  },
  // Low power drops the pressure projection entirely — a pure GPU flow map.
  // It keeps trails, direction, curl, momentum and decay; it loses only the
  // incompressibility that makes large swirls close on themselves.
  low: { tuning: FLUID_TUNING_FLOW, dpr: 1.25 },
};

/* -------------------------------------------------------------- shader ---- */

const DISPLAY_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uDisplacement;
uniform vec2 uResolution;
uniform float uTime;
uniform float uIntroProgress;
uniform float uScrollProgress;
uniform vec3 uInk;
uniform vec3 uMark;
uniform float uGrid;
uniform float uThick;
uniform float uArm;
uniform float uDisplace;
uniform float uStretch;
uniform float uDensityFloor;
uniform float uDensityCeiling;
uniform float uDrift;
uniform float uGrain;
uniform float uOpaque;

${GLSL_NOISE}
${GLSL_STAR}

/*
 * A star is mostly air — its area is about 0.6 r² where a circle's is 3.14 r² —
 * so a tip radius that merely matched the X's arm reach would read as a much
 * fainter field than the crosses did.
 *
 * Deliberately larger than the canvas halftone's 0.82 (motion/stitch.ts), for
 * the opposite reason: this lattice drops most of its cells (densityFloor 0.86
 * in the hero), so its stars are far apart and have room to be generous, where
 * the halftone fills every cell and has to hold its stars inside them.
 */
const float STAR_REACH = 1.25;

/**
 * One star lattice. "cell" is the cell size in q units; "flow" is the local
 * fluid displacement, which both squeezes the intra-cell coordinate (so the
 * mark is drawn longer along the flow) and is already baked into q by the
 * caller.
 *
 * The squeeze is applied to the coordinate before the star is evaluated, which
 * is what makes the liquid act on the stars themselves: under a fast stroke a
 * star's two axes pull apart along the current and it draws out into a comet,
 * then relaxes back to a point as the solver's velocity decays.
 */
float lattice(vec2 q, float cell, float thick, float arm, float px, vec2 flow, float density, float seed) {
  vec2 c = q / cell;
  vec2 id = floor(c) + seed;
  vec2 f = fract(c) - 0.5;

  float m = length(flow);
  if (m > 0.0001) {
    vec2 dir = flow / m;
    float k = m / (1.0 + m);
    f -= dir * dot(f, dir) * k * 0.8;
  }

  // Per-cell size, squared so the distribution leans small: many faint stars
  // and a few bright ones, rather than a grid of identical marks — which is
  // the one thing a lattice must not look like.
  float rnd = hash12(id + 7.13);
  float r = arm * STAR_REACH * (0.5 + 1.15 * rnd * rnd);

  float d = starDist(f, r);
  float aa = max(px / cell, 0.0035);
  float mark = 1.0 - smoothstep(-aa, aa, d);
  // The bloom carried past the edge. Without it a star at this size is a hard
  // little glyph; with it the field has depth and the brightest cells throw
  // some light into the ground around them.
  float halo = exp(-max(d, 0.0) / max(thick * 1.7, 0.004)) * 0.3;
  mark += (1.0 - mark) * halo;
  // Whole cells drop out in sparse zones: the reference has empty ground, not
  // a uniformly faded grid.
  float keep = step(density, hash12(id));
  return mark * keep;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 q = vec2(vUv.x * aspect, vUv.y);

  vec2 disp = texture(uDisplacement, vUv).xy;

  // Always-on drift: the composition breathes when nothing is happening, so
  // the section is not dead without a cursor.
  vec2 drift = vec2(
    fbm(q * 0.9 + vec2(0.0, uTime * 0.035)),
    fbm(q * 0.9 + vec2(11.7, -uTime * 0.028))) - 0.5;
  q += drift * uDrift;
  // Scroll gives the field a slow vertical parallax against the type above it.
  q.y += uScrollProgress * 0.06;
  q += disp * uDisplace;

  // Broad, slow zones: the size and density of the marks change over large
  // areas of the frame, not cell to cell — small-scale zone noise reads as
  // static rather than as composition.
  float zone = fbm(q * 0.62 + vec2(3.1, uTime * 0.012));
  float density = mix(uDensityFloor, uDensityCeiling, smoothstep(0.26, 0.74, fbm(q * 0.34 + 21.0)));

  // Three scales, weighted by a smooth zone field. Cross-fading whole lattices
  // is what keeps the size changes organic — varying a single lattice's cell
  // size would shear the grid and show rectangular tiles.
  float sel = clamp(zone * 2.9 - 0.35, 0.0, 2.0);
  float w0 = max(0.0, 1.0 - abs(sel - 0.0));
  float w1 = max(0.0, 1.0 - abs(sel - 1.0));
  float w2 = max(0.0, 1.0 - abs(sel - 2.0));
  float wsum = w0 + w1 + w2 + 0.0001;

  float base = 1.0 / uGrid;
  float px = 1.0 / max(uResolution.y, 1.0);
  vec2 flow = disp * uStretch;

  float field = 0.0;
  if (w0 > 0.001) field += w0 * lattice(q, base * 1.62, uThick, uArm, px, flow, density, 0.0);
  if (w1 > 0.001) field += w1 * lattice(q, base, uThick, uArm, px, flow, density, 37.0);
  if (w2 > 0.001) field += w2 * lattice(q, base * 0.615, uThick * 1.12, uArm, px, flow, density, 91.0);
  field /= wsum;

  // Intro: the same diagonal, motif-led order the stitch wipe uses.
  float order = (vUv.x * 0.55 + (1.0 - vUv.y) * 0.45);
  field *= smoothstep(order - 0.02, order + 0.3, uIntroProgress * 1.35);

  float energy = clamp(length(disp) * 3.4, 0.0, 1.0);
  vec3 markColour = mix(uMark, min(uMark * 1.22 + 0.03, vec3(1.0)), energy);
  float ink = field * (0.74 + 0.26 * energy);

  if (uOpaque > 0.5) {
    vec3 col = mix(uInk, markColour, ink);
    // Analogue grain, tied to the frame so it shimmers rather than sitting still.
    col += (hash12(gl_FragCoord.xy + fract(uTime) * 137.0) - 0.5) * uGrain;
    fragColor = vec4(col, 1.0);
  } else {
    // Transparent ground: only the thread is drawn, so the field can sit under
    // another layer. The context is premultiplied-alpha, so the colour has to
    // be multiplied by the coverage before it is written.
    float a = clamp(ink, 0.0, 1.0);
    fragColor = vec4(markColour * a, a);
  }
}`;

/* ---------------------------------------------------------- controller ---- */

export interface StitchFluidOptions {
  ink?: string;
  mark?: string;
  quality?: FieldQuality;
  field?: Partial<StitchFieldTuning>;
  /** Paint the ground, or leave it transparent to composite over a layer below. */
  opaque?: boolean;
  /**
   * Drive the field from a slow synthetic path instead of the pointer. Left
   * undefined it turns itself on for coarse pointers — a phone has no cursor,
   * and a liquid that only ever reacts to a tap is a dead liquid.
   */
  autoDrift?: boolean;
}

/**
 * The synthetic pointer: two incommensurable sine pairs, so the path never
 * repeats within a visit and never traces a recognisable figure. Slow enough
 * to read as a current in the cloth rather than something being dragged.
 */
function driftPoint(t: number): { x: number; y: number } {
  return {
    x: 0.5 + 0.34 * Math.sin(t * 0.128) + 0.1 * Math.sin(t * 0.317 + 1.7),
    y: 0.5 + 0.26 * Math.cos(t * 0.093) + 0.08 * Math.sin(t * 0.211 + 0.6),
  };
}

export interface StitchFluidHandle {
  /** 0..1 across the host section, from the page's own ScrollTrigger. */
  setScroll(progress: number): void;
  /** 0..1 reveal, driven once when the section first enters. */
  setIntro(progress: number): void;
  /** Viewport gate: false detaches the render loop entirely. */
  setActive(active: boolean): void;
  quality: FieldQuality;
  dispose(): void;
}

const POINTER_MARGIN = 40;

/**
 * Mounts the field inside `host` (which must be positioned). Returns null when
 * the platform cannot run it — the caller then paints the static field.
 */
export function createStitchFluid(
  host: HTMLElement,
  options: StitchFluidOptions = {},
): StitchFluidHandle | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  // pointer-events:none is not decoration — every link and button in this
  // section sits above this canvas and must stay clickable.
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";

  const created = createGL(canvas);
  if (!created || !created.caps.floatTargets) {
    created?.dispose();
    return null;
  }
  const handle: GLHandle = created;

  host.appendChild(canvas);
  const { gl } = handle;
  const quality = options.quality ?? detectQuality();
  const { tuning, dpr: dprCap } = QUALITY[quality];
  const field = { ...STITCH_FIELD_TUNING, ...options.field };
  const ink = hexToRgb(options.ink ?? STITCH_FIELD_COLOURS.ink);
  const mark = hexToRgb(options.mark ?? STITCH_FIELD_COLOURS.mark);
  const opaque = options.opaque ?? true;

  let fluid: FluidField;
  let display: Pass;
  try {
    display = createPass(gl, DISPLAY_FS);
    fluid = createFluidField(gl, tuning, host.clientWidth / Math.max(1, host.clientHeight));
  } catch (err) {
    // A shader that will not compile on this driver is a fallback case, not a
    // crash: log it once and let the caller paint the static field.
    console.warn("[stitch-fluid] falling back to the static field:", err);
    canvas.remove();
    handle.dispose();
    return null;
  }

  /* ------------------------------------------------------------ state --- */

  let rect = host.getBoundingClientRect();
  let clientX = -1e4;
  let clientY = -1e4;
  let hasClient = false;
  let inside = false;
  let scrollProgress = 0;
  let introProgress = 0;
  let elapsed = 0;
  let active = false;
  const autoDrift =
    options.autoDrift ??
    (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  let driftStarted = false;

  const onPointerMove = (event: PointerEvent): void => {
    clientX = event.clientX;
    clientY = event.clientY;
    hasClient = true;
  };
  // Touch: passive listeners only. The finger must be able to drag the liquid
  // AND scroll the page; preventDefault here would break the second.
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerMove, { passive: true });

  const onPointerOut = (): void => {
    hasClient = false;
    inside = false;
    fluid.leave();
  };
  document.addEventListener("pointerleave", onPointerOut);

  function syncSize(): void {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w < 2 || h < 2) return;
    if (handle.resize(w, h, cappedDpr(dprCap))) {
      fluid.setAspect(w / h);
    }
  }

  function syncPointer(): void {
    if (autoDrift && !hasClient) {
      // Touch devices: a slow automatic current instead of a cursor. A real
      // touch still takes over the moment one arrives, because `hasClient`
      // flips on the first pointerdown.
      const p = driftPoint(elapsed);
      if (!driftStarted) {
        driftStarted = true;
        fluid.enter(p.x, p.y);
        return;
      }
      fluid.move(p.x, p.y);
      return;
    }
    if (!hasClient) {
      if (inside) {
        inside = false;
        fluid.leave();
      }
      return;
    }
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    const mx = POINTER_MARGIN / Math.max(1, rect.width);
    const my = POINTER_MARGIN / Math.max(1, rect.height);
    const within = nx > -mx && nx < 1 + mx && ny > -my && ny < 1 + my;

    if (!within) {
      if (inside) {
        inside = false;
        fluid.leave();
      }
      return;
    }
    if (!inside) {
      // Teleport the sample cursor on entry: without this, the first frame
      // inside the section injects a splat for the whole distance travelled
      // outside it and the field jumps.
      inside = true;
      fluid.enter(nx, ny);
      return;
    }
    fluid.move(nx, ny);
  }

  const tick = (time: number, deltaMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    // gsap.ticker time is the site's one clock — Lenis, ScrollTrigger and
    // every tween already run off it, so the field cannot drift against them.
    elapsed = time;
    // One layout read per frame covers scroll, resize, orientation and route
    // transitions at once, and is cheaper than reading it per pointermove.
    rect = host.getBoundingClientRect();
    syncSize();
    syncPointer();

    if (!fluid.settled) fluid.step(dt);

    display.use();
    gl.uniform1i(display.u("uDisplacement"), fluid.bindDisplacement(0));
    gl.uniform2f(display.u("uResolution"), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(display.u("uTime"), elapsed);
    gl.uniform1f(display.u("uIntroProgress"), introProgress);
    gl.uniform1f(display.u("uScrollProgress"), scrollProgress);
    gl.uniform3f(display.u("uInk"), ink[0], ink[1], ink[2]);
    gl.uniform3f(display.u("uMark"), mark[0], mark[1], mark[2]);
    gl.uniform1f(display.u("uGrid"), field.gridScale);
    gl.uniform1f(display.u("uThick"), field.thickness);
    gl.uniform1f(display.u("uArm"), field.arm);
    gl.uniform1f(display.u("uDisplace"), field.displacementStrength);
    gl.uniform1f(display.u("uStretch"), field.stretch);
    gl.uniform1f(display.u("uDensityFloor"), field.densityFloor);
    gl.uniform1f(display.u("uDensityCeiling"), field.densityCeiling);
    gl.uniform1f(display.u("uDrift"), field.idleDrift);
    gl.uniform1f(display.u("uGrain"), field.grain);
    gl.uniform1f(display.u("uOpaque"), opaque ? 1 : 0);
    renderTo(gl, null);
    drawFullscreen(gl);
  };

  syncSize();
  // Render one frame immediately so the section is never a blank rectangle
  // between mount and the first ticker callback.
  tick(0, 16);

  return {
    quality,
    setScroll(p) {
      scrollProgress = Math.min(1, Math.max(0, p));
    },
    setIntro(p) {
      introProgress = Math.min(1, Math.max(0, p));
    },
    setActive(next) {
      if (next === active) return;
      active = next;
      if (next) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    },
    dispose() {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      document.removeEventListener("pointerleave", onPointerOut);
      fluid.dispose();
      display.dispose();
      handle.dispose();
      canvas.remove();
    },
  };
}

/* -------------------------------------------------------------- static ---- */

/* JS mirrors of the shader's hash/noise, so the fallback is the same field. */
function hash12(x: number, y: number): number {
  let px = (x * 0.1031) % 1;
  let py = (y * 0.103) % 1;
  let pz = (x * 0.0973) % 1;
  const d = px * (py + 33.33) + py * (pz + 33.33) + pz * (px + 33.33);
  px = (px + d) % 1;
  py = (py + d) % 1;
  pz = (pz + d) % 1;
  return Math.abs(((px + py) * pz) % 1);
}

function vnoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hash12(ix, iy);
  const b = hash12(ix + 1, iy);
  const c = hash12(ix, iy + 1);
  const d = hash12(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function fbm2(x: number, y: number): number {
  let amp = 0.5;
  let sum = 0;
  let px = x;
  let py = y;
  for (let i = 0; i < 4; i++) {
    sum += amp * vnoise(px, py);
    px = px * 2.03 + 17.1;
    py = py * 2.03 + 17.1;
    amp *= 0.5;
  }
  return sum;
}

/**
 * Static render of the same lattice on a 2D canvas — used when WebGL2 or
 * float render targets are missing, and whenever the visitor asks for reduced
 * motion. The zone selection picks the single winning scale per cell instead
 * of blending three, which fills cleanly and still follows the noise contours,
 * so the size changes stay organic rather than rectangular.
 *
 * The stars come from the same starPath the halftone uses and are sized by the
 * same rule the shader applies, so this is the field standing still rather than
 * a different picture drawn to look like it. What it cannot have is the halo,
 * which is a per-pixel falloff; a still frame does not need it.
 */
export function paintStaticStitchField(
  canvas: HTMLCanvasElement,
  options: { ink?: string; mark?: string; field?: Partial<StitchFieldTuning> } = {},
): void {
  const f = { ...STITCH_FIELD_TUNING, ...options.field };
  const ink = options.ink ?? STITCH_FIELD_COLOURS.ink;
  const mark = options.mark ?? STITCH_FIELD_COLOURS.mark;
  const host = canvas.parentElement;
  const w = host?.clientWidth ?? canvas.clientWidth;
  const h = host?.clientHeight ?? canvas.clientHeight;
  if (w < 2 || h < 2) return;

  const dpr = cappedDpr(2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = mark;

  const aspect = w / h;
  const base = 1 / f.gridScale;
  const scales = [base * 1.62, base, base * 0.615];

  for (let s = 0; s < scales.length; s++) {
    const cell = scales[s];
    const cols = Math.ceil(aspect / cell) + 1;
    const rows = Math.ceil(1 / cell) + 1;
    const cellPx = cell * h;
    const arm = cellPx * f.arm * STATIC_STAR_REACH;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const qx = (c + 0.5) * cell;
        const qy = (r + 0.5) * cell;
        const zone = fbm2(qx * 1.15 + 3.1, qy * 1.15 + 3.1);
        const sel = Math.min(2, Math.max(0, zone * 2.9 - 0.35));
        if (Math.round(sel) !== s) continue;
        const density =
          f.densityFloor +
          (f.densityCeiling - f.densityFloor) *
            smooth01(fbm2(qx * 0.55 + 21, qy * 0.55 + 21), 0.28, 0.72);
        if (hash12(c + s * 37, r + s * 37) < density) continue;
        // The shader's per-cell size, drawn from the same hash the GPU uses on
        // the same cell index, so the still frame keeps the sky's variety.
        const rnd = hash12(c + s * 37 + 7.13, r + s * 37 + 7.13);
        const radius = arm * (0.5 + 1.15 * rnd * rnd);
        if (radius < 0.5) continue;
        starPath(ctx, (qx / aspect) * w, qy * h, radius);
      }
    }
    ctx.fill();
  }
}

/** Mirrors STAR_REACH in the display shader — see the constant there. */
const STATIC_STAR_REACH = 1.25;

function smooth01(x: number, edge0: number, edge1: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

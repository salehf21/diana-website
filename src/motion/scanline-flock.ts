/**
 * The scanline flock — a perspective scene of abstract birds and Arabic
 * letterform fragments travelling from the right of the frame, across the
 * foreground, and away toward a vanishing point left of centre.
 *
 * Everything visible is built from the same two primitives: thin vertical
 * scanlines and rectangular blocks. A bird is not a bird sprite; it is a
 * silhouette sampled by a column lattice whose bars thin, drop out and
 * reappear. That is why the forms *assemble* out of lines as they enter, read
 * clearly as they cross the foreground, and dissolve back into lines as they
 * recede: readability is a per-instance parameter feeding the column survival
 * threshold, not a fade.
 *
 * Depth is real, not a stack of scaled 2D layers. Each instance carries a Z,
 * and a single perspective divide drives scale, screen convergence, speed,
 * fog, contrast, column count and edge softness together — which is what makes
 * the near forms large and crisp and the distant ones compressed and thin.
 *
 * Draw order per frame:
 *   substrate   opaque scanline ground, pointer bend, density zones
 *   glyphs      instanced Arabic fragments
 *   birds       instanced flocks
 *   grain       analogue noise + vignette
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
import { arabicFamily, buildGlyphAtlas, cropRect, GLYPH_LETTERS } from "./glyph-atlas";

/* ------------------------------------------------------------- tuning ----- */

export interface FlockTuning {
  /** Vertical scanline columns across the substrate at 1440px wide. */
  substrateColumns: number;
  /** Substrate row bands — how tall the rectangular blocks are. */
  substrateRows: number;
  /** 0..1: how much of the substrate is intentionally left empty. */
  substrateSparsity: number;
  /** Column counts a form is sampled by, near and far. */
  formColumns: [number, number];
  /** Row bands a form is broken into, near and far. */
  formRows: [number, number];
  /** Camera focal length in world units. Larger = flatter perspective. */
  focal: number;
  /** Near and far Z of the travel corridor. */
  depthRange: [number, number];
  /** World X the forms enter at and exit at. Positive is screen-right. */
  span: [number, number];
  /** Screen-space vanishing point, in units where the viewport is 2 tall. */
  vanish: [number, number];
  /** Loop time in seconds for the nearest instances. */
  crossingSeconds: number;
  /** Wing beats per second. */
  flapRate: number;
  /** Pointer influence radius (screen units) and displacement strength. */
  pointerRadius: number;
  pointerStrength: number;
  /** Vertical parallax across the section, in screen units. */
  parallax: number;
  /** Fog: how fast distant forms sink into the background colour. */
  fogDensity: number;
  /** Analogue grain amplitude and vignette depth. */
  grain: number;
  vignette: number;
}

/** Final values (documented in docs/GPU_FIELDS.md §4). */
export const FLOCK_TUNING: FlockTuning = {
  substrateColumns: 208,
  substrateRows: 112,
  // Ceiling on how much of the frame can carry a line at all: at 0.86 the
  // densest bands reach ~86% of columns and the empty ones reach none.
  substrateSparsity: 0.86,
  formColumns: [30, 11],
  formRows: [22, 9],
  // A shallower corridor with a longer lens. The forms stay large and legible
  // across the foreground instead of shrinking away in the first second.
  focal: 2.4,
  depthRange: [0.2, 4.6],
  span: [3.9, -2.4],
  vanish: [-0.2, 0.04],
  crossingSeconds: 26,
  flapRate: 1.15,
  pointerRadius: 0.055,
  pointerStrength: 1,
  parallax: 0.3,
  fogDensity: 0.66,
  grain: 0.05,
  vignette: 0.42,
};

export const FLOCK_COLOURS = {
  ink: "#181612",
  line: "#aa9a7a",
} as const;

interface Population {
  birds: number;
  glyphs: number;
  dpr: number;
  substrateScale: number;
}

const POPULATION: Record<FieldQuality, Population> = {
  high: { birds: 92, glyphs: 22, dpr: 1.75, substrateScale: 1 },
  mid: { birds: 58, glyphs: 15, dpr: 1.6, substrateScale: 0.78 },
  // Mobile: fewer forms, fewer columns, weaker interaction — the brief's
  // "reduce the number of lines, noise octaves, and interaction strength".
  low: { birds: 30, glyphs: 9, dpr: 1.5, substrateScale: 0.72 },
};

/* -------------------------------------------------------------- shaders --- */

const SUBSTRATE_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform float uTime;
uniform float uScrollProgress;
uniform float uIntroProgress;
uniform vec3 uInk;
uniform vec3 uLine;
uniform float uColumns;
uniform float uRows;
uniform float uSparsity;
uniform float uPointerRadius;

${GLSL_NOISE}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;

  // Soft pointer field. Lines bend away from the cursor and widen near it —
  // no hard circle, no spotlight: the radius only shows through what it does
  // to the lattice.
  vec2 d = vec2((uv.x - uPointer.x) * aspect, uv.y - uPointer.y);
  float influence = exp(-dot(d, d) / uPointerRadius) * uPointerStrength;
  uv += normalize(d + 1e-5) * influence * 0.05;

  // Slow vertical parallax against the content scrolling over it.
  uv.y += uScrollProgress * 0.06;

  // Two density fields, not one. "band" is horizontal only, so a column
  // belongs to a region of the frame rather than flickering in and out along
  // its own height; "zone" is two-dimensional and breaks the surviving columns
  // into blocks. Both are pushed through smoothstep so the frame has genuinely
  // empty ground, which is what stops the substrate becoming wallpaper.
  float band = smoothstep(0.34, 0.66, fbm(vec2(uv.x * 1.5 + 4.0, 2.0)));
  float zone = smoothstep(0.3, 0.7, fbm(vec2(uv.x * 2.3, uv.y * 1.1) + vec2(0.0, uTime * 0.01)));
  float breathe = 0.5 + 0.5 * sin(uTime * 0.07);

  float x = uv.x * uColumns;
  float column = floor(x);
  float fx = fract(x);
  float aa = fwidth(x);

  // Which columns exist at all. uSparsity sets how much of the frame can ever
  // carry a line; band decides where.
  float present = step(uSparsity - band * uSparsity, hash11(column * 1.13));
  // Mostly hairlines; roughly one column in fifteen is a wide block.
  float wide = step(0.93, hash11(column * 3.7 + 5.0));
  float w = mix(0.04, 0.16, hash11(column * 2.9)) + wide * 0.55;
  w *= 1.0 + influence * 1.5;
  float bar = 1.0 - smoothstep(w - aa, w + aa, fx);

  // Segmentation in two grains: runs of four rows survive together (the
  // rectangular blocks) and single rows drop out inside them (the fragments).
  float rowPhase = hash11(column * 7.3) * 5.0;
  float row = floor(uv.y * uRows + rowPhase);
  float coarse = step(0.72 - zone * 0.62, hash12(vec2(column * 1.9, floor(row * 0.25))));
  float fine = step(0.22, hash12(vec2(column * 2.7, row)));

  float field = present * bar * coarse * fine;

  // Broken horizontal rules — editorial, not topographic: straight fragments
  // sitting like registration marks behind the flock.
  float rules = 0.0;
  for (int i = 0; i < 3; i++) {
    float ry = 0.22 + float(i) * 0.28;
    float rule = 1.0 - smoothstep(0.0, 0.0016 + fwidth(uv.y), abs(uv.y - ry));
    rules += rule * step(0.68, hash11(floor(uv.x * 38.0) + float(i) * 13.0));
  }

  float intensity = field * mix(0.62, 1.0, breathe) + rules * 0.3;
  intensity *= smoothstep(0.0, 0.65, uIntroProgress);

  vec3 col = mix(uInk, uLine, clamp(intensity, 0.0, 1.0) * 0.66);
  fragColor = vec4(col, 1.0);
}`;

/** Shared vertex stage for both instanced passes. */
function instanceVs(glyph: boolean): string {
  return /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aSeedA;   // seed, phase, flockPhase, flapRate
layout(location = 2) in vec4 aSeedB;   // baseY, speed, size, curveAmp
${glyph ? "layout(location = 3) in vec4 aRect;\nout vec4 vRect;\nout float vRot;\nout float vSquash;" : ""}

uniform float uTime;
uniform vec2 uResolution;
uniform float uFocal;
uniform vec2 uVanish;
uniform vec2 uDepthRange;
uniform vec2 uSpan;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform float uPointerRadius;
uniform float uScrollProgress;
uniform float uParallax;

out vec2 vQ;
out float vDepth;
out float vRead;
out float vSeed;
out float vFlap;
out float vPointer;

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Path parameter. Every instance runs the same corridor at its own speed and
  // its own offset, so the loop never reads as a loop.
  float t = fract(aSeedA.y + uTime * aSeedB.y);

  // Depth eases so forms linger in the readable middle distance rather than
  // rushing through it.
  float z = mix(uDepthRange.x, uDepthRange.y, pow(t, 0.82));
  float persp = uFocal / (uFocal + z);

  // The corridor is measured in screen-height units, so on a narrow viewport
  // an un-scaled span would spend most of the crossing off the left and right
  // edges and almost nothing would be visible. Scale it with the aspect.
  float reach = clamp(aspect / 1.6, 0.5, 1.15);
  float wx = mix(uSpan.x, uSpan.y, t) * reach;
  // Curved flight, not a ruled line; the flock phase keeps a formation loose
  // but coordinated.
  float wy = aSeedB.x + aSeedB.w * sin(t * 3.14159 * 1.15 + aSeedA.z);

  vec2 screen = uVanish + vec2(wx, wy) * persp;
  screen.y += (uScrollProgress - 0.5) * uParallax * (0.3 + 0.7 * persp);

  vec2 pointerScreen = vec2((uPointer.x * 2.0 - 1.0) * aspect, (1.0 - uPointer.y) * 2.0 - 1.0);
  vec2 pd = screen - pointerScreen;
  float influence = exp(-dot(pd, pd) / (uPointerRadius * 12.0)) * uPointerStrength;
  // Near forms are pushed more than distant ones — the displacement obeys the
  // same perspective as everything else.
  screen += normalize(pd + 1e-5) * influence * 0.08 * persp;
  vPointer = influence;

  float size = aSeedB.z * persp;
  vec2 pos = screen + aCorner * size;
  gl_Position = vec4(pos.x / aspect, pos.y, 0.0, 1.0);

  vQ = aCorner;
  vDepth = clamp((z - uDepthRange.x) / (uDepthRange.y - uDepthRange.x), 0.0, 1.0);
  // Assemble on entry, hold across the foreground, dissolve into the distance.
  vRead = smoothstep(0.01, 0.2, t) * (1.0 - smoothstep(0.5, 0.95, t));
  vSeed = aSeedA.x;
  vFlap = 0.16 + 0.44 * sin(uTime * aSeedA.w + aSeedA.z * 6.2831);
${
  glyph
    ? `  vRect = aRect;
  // A very shallow 3D tilt: enough to feel dimensional, never enough to lose
  // the letterform's character.
  vRot = 0.42 * sin(uTime * 0.13 + aSeedA.x * 5.1);
  vSquash = 0.74 + 0.26 * cos(uTime * 0.11 + aSeedA.x * 3.3);`
    : ""
}
}`;
}

const FORM_COMMON = /* glsl */ `
${GLSL_NOISE}
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec2 uFormColumns;
uniform vec2 uFormRows;
uniform float uIntroProgress;
uniform float uFogDensity;

in vec2 vQ;
in float vDepth;
in float vRead;
in float vSeed;
in float vFlap;
in float vPointer;
out vec4 fragColor;

/**
 * Turn a silhouette into scanlines and blocks. Column count falls with depth,
 * so distant forms are coarser and thinner; the antialias width grows with
 * depth, which is the depth-of-field cue.
 */
vec2 scanline(vec2 q, float readability) {
  float cols = mix(uFormColumns.x, uFormColumns.y, vDepth);
  float xs = (q.x + 0.5) * cols;
  float column = floor(xs);
  float fx = fract(xs);
  float w = clamp(mix(0.26, 0.98, hash12(vec2(column, vSeed))) * (1.0 + vPointer * 0.9), 0.05, 1.0);
  float aa = fwidth(xs) * (1.0 + vDepth * 2.6);
  float bar = 1.0 - smoothstep(w - aa, w + aa, fx);

  float rows = mix(uFormRows.x, uFormRows.y, vDepth);
  float row = floor((q.y + 0.5) * rows + hash12(vec2(column, vSeed + 5.0)) * 3.0);
  // The survival threshold IS the assemble/dissolve: at low readability only a
  // few fragments of the silhouette exist at all.
  float keep = step(hash12(vec2(column * 1.7, row * 3.1) + vSeed), 0.16 + 0.84 * readability);
  return vec2(bar * keep, aa);
}

vec4 shade(float coverage) {
  float fog = exp(-vDepth * uFogDensity * 3.0);
  vec3 c = mix(uInk, uLine, clamp(fog + 0.3, 0.0, 1.0));
  // High contrast only for the closest forms: alpha falls with depth faster
  // than the colour does, so distant birds thin out rather than grey out.
  float a = coverage * clamp(mix(0.24, 1.15, fog), 0.0, 1.0) * uIntroProgress;
  return vec4(c, a);
}`;

const BIRD_FS = /* glsl */ `#version 300 es
precision highp float;
${FORM_COMMON}

/**
 * Abstract bird: two tapered wings sweeping through a shared curve, plus a
 * small body. "bend" animates the curve, which changes the silhouette — the
 * wing motion is a change of shape, never a feather texture.
 */
float birdMask(vec2 q, float bend) {
  float span = 0.46;
  float ax = abs(q.x);
  float centre = bend * pow(ax / span, 1.45) * span;
  float thick = mix(0.075, 0.010, smoothstep(0.02, span, ax));
  float wing = (1.0 - smoothstep(thick * 0.5, thick, abs(q.y - centre)))
    * (1.0 - smoothstep(span - 0.02, span, ax));
  float body = 1.0 - smoothstep(0.045, 0.078, length(q * vec2(1.0, 1.95)));
  return clamp(wing + body, 0.0, 1.0);
}

void main() {
  float mask = birdMask(vQ, vFlap);
  if (mask <= 0.002) discard;
  vec2 s = scanline(vQ, vRead);
  float coverage = mask * s.x;
  if (coverage <= 0.003) discard;
  fragColor = shade(coverage);
}`;

const GLYPH_FS = /* glsl */ `#version 300 es
precision highp float;
${FORM_COMMON}
uniform sampler2D uAtlas;
in vec4 vRect;
in float vRot;
in float vSquash;

void main() {
  vec2 q = vQ;
  q.x /= max(0.3, vSquash);
  float c = cos(vRot);
  float sn = sin(vRot);
  q = mat2(c, -sn, sn, c) * q;
  vec2 local = q + 0.5;
  if (local.x < 0.0 || local.x > 1.0 || local.y < 0.0 || local.y > 1.0) discard;

  // v is flipped: the atlas canvas is top-down, the quad is bottom-up.
  vec2 uv = vec2(mix(vRect.x, vRect.z, local.x), mix(vRect.w, vRect.y, local.y));
  float mask = smoothstep(0.32, 0.6, texture(uAtlas, uv).a);
  if (mask <= 0.002) discard;

  // Glyphs are held below the birds' readability ceiling on purpose: a letter
  // that resolves fully stops being a fragment and starts being type set on
  // the page, which is the one thing this scene must not do.
  vec2 s = scanline(vQ, vRead * 0.74);
  float coverage = mask * s.x;
  if (coverage <= 0.003) discard;
  fragColor = shade(coverage);
}`;

const GRAIN_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uGrain;
uniform float uVignette;
uniform vec3 uInk;

${GLSL_NOISE}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float n = hash12(gl_FragCoord.xy + fract(uTime) * 311.0) - 0.5;

  // Grain layer: light where positive, ground-coloured where negative.
  float aGrain = abs(n) * uGrain;
  vec3 cGrain = n > 0.0 ? vec3(1.0) : uInk;

  // Vignette layer, composited under the grain.
  float r = length((vUv - 0.5) * vec2(aspect, 1.0));
  float aVig = smoothstep(0.42, 1.05, r) * uVignette;

  float a = aGrain + aVig * (1.0 - aGrain);
  if (a <= 0.001) discard;
  vec3 c = (cGrain * aGrain + uInk * aVig * (1.0 - aGrain)) / a;
  fragColor = vec4(c, a);
}`;

/* ---------------------------------------------------------- population ---- */

/** Deterministic PRNG: the composition is identical on every load, which is
 *  what makes the QA screenshots comparable frame to frame. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface InstanceData {
  seedA: Float32Array;
  seedB: Float32Array;
  rects?: Float32Array;
  count: number;
}

/**
 * Birds are generated in flocks: members share a base height, a path phase and
 * a wing rate, and are spread into a loose echelon rather than scattered.
 */
function buildBirds(count: number, tuning: FlockTuning): InstanceData {
  const rnd = mulberry32(0x0d1a4a);
  const seedA = new Float32Array(count * 4);
  const seedB = new Float32Array(count * 4);

  let i = 0;
  while (i < count) {
    const members = Math.min(count - i, 4 + Math.floor(rnd() * 6));
    const flockPhase = rnd();
    const flockY = (rnd() - 0.45) * 1.9;
    const flockRate = tuning.flapRate * (0.75 + rnd() * 0.6);
    const flockSpeed = (1 / tuning.crossingSeconds) * (0.72 + rnd() * 0.7);

    for (let m = 0; m < members; m++, i++) {
      const lead = m / Math.max(1, members - 1);
      seedA[i * 4 + 0] = rnd() * 97;
      // Echelon: each member trails the one ahead by a small slice of path.
      seedA[i * 4 + 1] = (flockPhase + lead * 0.045 + (rnd() - 0.5) * 0.012 + 1) % 1;
      seedA[i * 4 + 2] = rnd() * 6.2831;
      seedA[i * 4 + 3] = flockRate * (0.92 + rnd() * 0.16) * 6.2831;

      seedB[i * 4 + 0] = flockY + (lead - 0.5) * 0.34 + (rnd() - 0.5) * 0.1;
      seedB[i * 4 + 1] = flockSpeed * (0.97 + rnd() * 0.06);
      seedB[i * 4 + 2] = 0.3 + rnd() * 0.34;
      seedB[i * 4 + 3] = 0.16 + rnd() * 0.3;
    }
  }
  return { seedA, seedB, count };
}

/** Glyphs drift through the same corridor, slower and sparser than the birds. */
function buildGlyphs(
  count: number,
  tuning: FlockTuning,
  rects: Array<[number, number, number, number]>,
): InstanceData {
  const rnd = mulberry32(0x5e17ab);
  const seedA = new Float32Array(count * 4);
  const seedB = new Float32Array(count * 4);
  const rectData = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const base = rects[Math.floor(rnd() * rects.length) % rects.length];
    // Roughly half arrive whole and readable; the rest are cropped curves.
    const crop = rnd() < 0.48 ? 0 : 0.2 + rnd() * 0.35;
    const r = cropRect(base, crop, rnd(), rnd());
    rectData.set(r, i * 4);

    seedA[i * 4 + 0] = rnd() * 97;
    seedA[i * 4 + 1] = rnd();
    seedA[i * 4 + 2] = rnd() * 6.2831;
    seedA[i * 4 + 3] = 0;

    seedB[i * 4 + 0] = (rnd() - 0.45) * 2.1;
    seedB[i * 4 + 1] = (1 / tuning.crossingSeconds) * (0.5 + rnd() * 0.5);
    seedB[i * 4 + 2] = 0.26 + rnd() * 0.3;
    seedB[i * 4 + 3] = 0.1 + rnd() * 0.26;
  }
  return { seedA, seedB, rects: rectData, count };
}

/* ------------------------------------------------------------- geometry --- */

const QUAD = new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]);

interface InstancedMesh {
  vao: WebGLVertexArrayObject;
  count: number;
  dispose(): void;
}

function createInstancedMesh(
  gl: WebGL2RenderingContext,
  quadBuffer: WebGLBuffer,
  data: InstanceData,
): InstancedMesh {
  const vao = gl.createVertexArray();
  if (!vao) throw new Error("scanline-flock: could not create VAO");
  gl.bindVertexArray(vao);

  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const buffers: WebGLBuffer[] = [];
  const attach = (location: number, source: Float32Array): void => {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("scanline-flock: could not create buffer");
    buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, source, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(location, 1);
  };

  attach(1, data.seedA);
  attach(2, data.seedB);
  if (data.rects) attach(3, data.rects);

  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  return {
    vao,
    count: data.count,
    dispose() {
      for (const b of buffers) gl.deleteBuffer(b);
      gl.deleteVertexArray(vao);
    },
  };
}

/* ---------------------------------------------------------- controller ---- */

export interface ScanlineFlockOptions {
  ink?: string;
  line?: string;
  quality?: FieldQuality;
  tuning?: Partial<FlockTuning>;
  /**
   * Multiplies the instance counts for this placement. A scene mounted in a
   * narrow band beside a column of text needs a fraction of the population a
   * full-bleed section carries, or it reads as a screensaver.
   */
  populationScale?: number;
}

export interface ScanlineFlockHandle {
  setScroll(progress: number): void;
  setIntro(progress: number): void;
  setActive(active: boolean): void;
  quality: FieldQuality;
  dispose(): void;
}

export function createScanlineFlock(
  host: HTMLElement,
  options: ScanlineFlockOptions = {},
): ScanlineFlockHandle | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";

  const created = createGL(canvas);
  if (!created) return null;
  const handle: GLHandle = created;
  host.appendChild(canvas);

  const { gl } = handle;
  const quality = options.quality ?? detectQuality();
  const base = POPULATION[quality];
  const scale = Math.max(0.15, Math.min(1.6, options.populationScale ?? 1));
  const pop: Population = {
    ...base,
    birds: Math.max(6, Math.round(base.birds * scale)),
    glyphs: Math.max(2, Math.round(base.glyphs * scale)),
  };
  const T = { ...FLOCK_TUNING, ...options.tuning };
  const ink = hexToRgb(options.ink ?? FLOCK_COLOURS.ink);
  const line = hexToRgb(options.line ?? FLOCK_COLOURS.line);

  let substrate: Pass;
  let birdPass: Pass;
  let glyphPass: Pass;
  let grainPass: Pass;
  let quadBuffer: WebGLBuffer;
  let birds: InstancedMesh;
  try {
    substrate = createPass(gl, SUBSTRATE_FS);
    birdPass = createPass(gl, BIRD_FS, instanceVs(false));
    glyphPass = createPass(gl, GLYPH_FS, instanceVs(true));
    grainPass = createPass(gl, GRAIN_FS);

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("scanline-flock: could not create quad buffer");
    quadBuffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);

    birds = createInstancedMesh(gl, quadBuffer, buildBirds(pop.birds, T));
  } catch (err) {
    console.warn("[scanline-flock] falling back to the static field:", err);
    canvas.remove();
    handle.dispose();
    return null;
  }

  // Glyphs need the page's Arabic font to be loaded before the atlas is drawn,
  // so they join a beat after the birds rather than blocking the whole scene.
  let glyphs: InstancedMesh | null = null;
  let atlasTexture: WebGLTexture | null = null;
  let disposed = false;
  void document.fonts.ready.then(() => {
    if (disposed) return;
    const atlas = buildGlyphAtlas();
    if (!atlas) return;
    const texture = gl.createTexture();
    if (!texture) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
    atlasTexture = texture;
    try {
      glyphs = createInstancedMesh(gl, quadBuffer, buildGlyphs(pop.glyphs, T, atlas.rects));
    } catch {
      glyphs = null;
    }
  });

  /* ------------------------------------------------------------ state --- */

  let rect = host.getBoundingClientRect();
  let clientX = -1e4;
  let clientY = -1e4;
  let hasClient = false;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let pointerTargetX = 0.5;
  let pointerTargetY = 0.5;
  let pointerStrength = 0;
  let pointerTargetStrength = 0;
  let scrollProgress = 0;
  let introProgress = 0;
  let active = false;

  const onPointerMove = (event: PointerEvent): void => {
    clientX = event.clientX;
    clientY = event.clientY;
    hasClient = true;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerMove, { passive: true });
  const onPointerOut = (): void => {
    hasClient = false;
  };
  document.addEventListener("pointerleave", onPointerOut);

  const columns = Math.round(T.substrateColumns * pop.substrateScale);
  const rows = Math.round(T.substrateRows * pop.substrateScale);

  function syncSize(): void {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w < 2 || h < 2) return;
    handle.resize(w, h, cappedDpr(pop.dpr));
  }

  function syncPointer(dt: number): void {
    if (hasClient && rect.width > 1) {
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      const within = nx > -0.15 && nx < 1.15 && ny > -0.15 && ny < 1.15;
      if (within) {
        pointerTargetX = nx;
        pointerTargetY = ny;
        pointerTargetStrength = T.pointerStrength;
      } else {
        pointerTargetStrength = 0;
      }
    } else {
      pointerTargetStrength = 0;
    }
    // Frame-rate independent smoothing — the interpolation the brief asks for,
    // and what stops the field snapping between pointer samples.
    const k = 1 - Math.exp(-dt * 7);
    pointerX += (pointerTargetX - pointerX) * k;
    pointerY += (pointerTargetY - pointerY) * k;
    // Slower on release so the field returns to rest gradually.
    const kr = 1 - Math.exp(-dt * (pointerTargetStrength > pointerStrength ? 6 : 2.2));
    pointerStrength += (pointerTargetStrength - pointerStrength) * kr;
  }

  function setFormUniforms(pass: Pass, time: number): void {
    const aspectW = gl.drawingBufferWidth;
    const aspectH = gl.drawingBufferHeight;
    gl.uniform1f(pass.u("uTime"), time);
    gl.uniform2f(pass.u("uResolution"), aspectW, aspectH);
    gl.uniform1f(pass.u("uFocal"), T.focal);
    gl.uniform2f(pass.u("uVanish"), T.vanish[0], T.vanish[1]);
    gl.uniform2f(pass.u("uDepthRange"), T.depthRange[0], T.depthRange[1]);
    gl.uniform2f(pass.u("uSpan"), T.span[0], T.span[1]);
    gl.uniform2f(pass.u("uPointer"), pointerX, pointerY);
    gl.uniform1f(pass.u("uPointerStrength"), pointerStrength);
    gl.uniform1f(pass.u("uPointerRadius"), T.pointerRadius);
    gl.uniform1f(pass.u("uScrollProgress"), scrollProgress);
    gl.uniform1f(pass.u("uParallax"), T.parallax);
    gl.uniform3f(pass.u("uInk"), ink[0], ink[1], ink[2]);
    gl.uniform3f(pass.u("uLine"), line[0], line[1], line[2]);
    gl.uniform2f(pass.u("uFormColumns"), T.formColumns[0], T.formColumns[1]);
    gl.uniform2f(pass.u("uFormRows"), T.formRows[0], T.formRows[1]);
    gl.uniform1f(pass.u("uIntroProgress"), introProgress);
    gl.uniform1f(pass.u("uFogDensity"), T.fogDensity);
  }

  const tick = (time: number, deltaMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    rect = host.getBoundingClientRect();
    syncSize();
    syncPointer(dt);

    renderTo(gl, null);
    gl.disable(gl.BLEND);

    substrate.use();
    gl.uniform2f(substrate.u("uResolution"), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(substrate.u("uPointer"), pointerX, 1 - pointerY);
    gl.uniform1f(substrate.u("uPointerStrength"), pointerStrength);
    gl.uniform1f(substrate.u("uPointerRadius"), T.pointerRadius);
    gl.uniform1f(substrate.u("uTime"), time);
    gl.uniform1f(substrate.u("uScrollProgress"), scrollProgress);
    gl.uniform1f(substrate.u("uIntroProgress"), introProgress);
    gl.uniform3f(substrate.u("uInk"), ink[0], ink[1], ink[2]);
    gl.uniform3f(substrate.u("uLine"), line[0], line[1], line[2]);
    gl.uniform1f(substrate.u("uColumns"), columns);
    gl.uniform1f(substrate.u("uRows"), rows);
    gl.uniform1f(substrate.u("uSparsity"), T.substrateSparsity);
    drawFullscreen(gl);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Glyphs first: they read as the deeper layer of the same visual language.
    if (glyphs && atlasTexture) {
      glyphPass.use();
      setFormUniforms(glyphPass, time);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.uniform1i(glyphPass.u("uAtlas"), 0);
      gl.bindVertexArray(glyphs.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glyphs.count);
    }

    birdPass.use();
    setFormUniforms(birdPass, time);
    gl.bindVertexArray(birds.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, birds.count);
    gl.bindVertexArray(null);

    grainPass.use();
    gl.uniform2f(grainPass.u("uResolution"), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(grainPass.u("uTime"), time);
    gl.uniform1f(grainPass.u("uGrain"), T.grain);
    gl.uniform1f(grainPass.u("uVignette"), T.vignette);
    gl.uniform3f(grainPass.u("uInk"), ink[0], ink[1], ink[2]);
    drawFullscreen(gl);

    gl.disable(gl.BLEND);
  };

  syncSize();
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
      disposed = true;
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      document.removeEventListener("pointerleave", onPointerOut);
      birds.dispose();
      glyphs?.dispose();
      if (atlasTexture) gl.deleteTexture(atlasTexture);
      gl.deleteBuffer(quadBuffer);
      substrate.dispose();
      birdPass.dispose();
      glyphPass.dispose();
      grainPass.dispose();
      handle.dispose();
      canvas.remove();
    },
  };
}

/* -------------------------------------------------------------- static ---- */

/**
 * No-WebGL / reduced-motion render: the substrate's scanline ground with a few
 * bird silhouettes frozen mid-corridor, drawn on a 2D canvas. Same vocabulary,
 * one frame, no loop.
 */
export function paintStaticFlock(
  canvas: HTMLCanvasElement,
  options: { ink?: string; line?: string; tuning?: Partial<FlockTuning> } = {},
): void {
  const T = { ...FLOCK_TUNING, ...options.tuning };
  const ink = options.ink ?? FLOCK_COLOURS.ink;
  const line = options.line ?? FLOCK_COLOURS.line;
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

  const rnd = mulberry32(0x0d1a4a);
  const columns = Math.round(T.substrateColumns * 0.8);
  const colWidth = w / columns;

  // Substrate.
  ctx.fillStyle = line;
  for (let c = 0; c < columns; c++) {
    const zone = 0.35 + 0.65 * Math.abs(Math.sin(c * 0.037) * Math.cos(c * 0.011));
    if (rnd() > zone) continue;
    const barW = colWidth * (0.08 + rnd() * (rnd() > 0.86 ? 0.6 : 0.2));
    const blocks = 2 + Math.floor(rnd() * 5);
    for (let b = 0; b < blocks; b++) {
      const y = rnd() * h;
      const bh = h * (0.02 + rnd() * 0.16);
      ctx.globalAlpha = 0.12 + rnd() * 0.28;
      ctx.fillRect(c * colWidth, y, barW, bh);
    }
  }

  // A frozen flock, sampled by the same column lattice. Nearer birds are
  // larger, denser and higher-contrast, exactly as in the live scene.
  const flock: Array<[number, number, number]> = [];
  for (let i = 0; i < 22; i++) {
    const t = rnd();
    flock.push([0.9 - t * 0.78, 0.16 + rnd() * 0.68, 1 - t]);
  }
  for (const [fx, fy, near] of flock) {
    const span = (0.05 + near * 0.13) * Math.min(w, h) * 2;
    const cols = Math.round(10 + near * 20);
    const step = span / cols;
    const cx = fx * w;
    const cy = fy * h;
    ctx.globalAlpha = 0.16 + near * 0.7;
    for (let c = 0; c <= cols; c++) {
      if (rnd() > 0.28 + near * 0.6) continue;
      const u = c / cols - 0.5;
      const lx = u * span;
      // Same wing curve as birdMask: tips sweep up along |x|^1.45.
      const droop = 0.42 * Math.pow(Math.abs(u) / 0.5, 1.45) * span * 0.42;
      // Thick at the body, thin at the tips — a bar, not a dot.
      const thick = Math.max(1.2, span * (0.075 - 0.062 * Math.abs(u) * 2) * 1.6);
      ctx.fillRect(cx + lx, cy - droop, Math.max(1, step * (0.25 + rnd() * 0.65)), thick);
    }
  }

  // Arabic fragments, given the same treatment: the letter is drawn once on an
  // offscreen canvas and vertical channels are knocked out of it, so the glyph
  // arrives as scanlines rather than as type sitting on the page.
  const cell = document.createElement("canvas");
  const cellCtx = cell.getContext("2d");
  if (cellCtx) {
    const family = arabicFamily();
    for (let i = 0; i < 6; i++) {
      const size = Math.round(Math.min(w, h) * (0.09 + rnd() * 0.13));
      cell.width = size;
      cell.height = size;
      cellCtx.clearRect(0, 0, size, size);
      cellCtx.font = `600 ${Math.round(size * 0.78)}px ${family}`;
      cellCtx.textAlign = "center";
      cellCtx.textBaseline = "middle";
      cellCtx.fillStyle = line;
      cellCtx.fillText(GLYPH_LETTERS[Math.floor(rnd() * GLYPH_LETTERS.length)], size / 2, size / 2);
      cellCtx.globalCompositeOperation = "destination-out";
      const bars = 9 + Math.floor(rnd() * 9);
      for (let b = 0; b < bars; b++) {
        if (rnd() > 0.5) continue;
        cellCtx.fillRect((b / bars) * size, 0, (size / bars) * (0.3 + rnd() * 0.5), size);
      }
      cellCtx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.18 + rnd() * 0.42;
      ctx.drawImage(cell, rnd() * (w - size) * 0.9 + w * 0.1, rnd() * (h - size));
    }
  }
  ctx.globalAlpha = 1;
}

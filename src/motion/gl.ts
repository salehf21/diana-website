/**
 * Minimal WebGL2 toolkit — shared by the two GPU fields on this site
 * (motion/fluid.ts + motion/stitch-fluid.ts, motion/scanline-flock.ts).
 *
 * Deliberately not a framework and deliberately not three.js: the whole
 * dependency list for both effects is this file. Everything allocated here is
 * returned on a handle with a `dispose()`, because these fields mount and
 * unmount on every route change and a leaked context is a hard failure.
 *
 * Conventions:
 *  - Every full-screen pass draws a single triangle generated from gl_VertexID,
 *    so no vertex buffer and no VAO is needed for post-style passes.
 *  - Render targets are half-float (RGBA16F). If the platform cannot render to
 *    float, callers fall back to their static path rather than emulating it in
 *    8-bit: a velocity field quantised to 256 levels reads as banding, and a
 *    wrong-looking effect is worse than an honest static one.
 */

/* ------------------------------------------------------------ context ----- */

export interface GLCaps {
  /** Can we render into RGBA16F? Required for any simulation target. */
  floatTargets: boolean;
  /** Linear filtering on those targets (advection quality). */
  linearFloat: boolean;
  maxTextureSize: number;
}

export interface GLHandle {
  gl: WebGL2RenderingContext;
  caps: GLCaps;
  canvas: HTMLCanvasElement;
  /** Sized in device pixels from CSS size × capped DPR. Returns true if changed. */
  resize(cssWidth: number, cssHeight: number, dpr: number): boolean;
  dispose(): void;
}

const CONTEXT_ATTRS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "high-performance",
  failIfMajorPerformanceCaveat: false,
};

/** null when WebGL2 is unavailable — every caller has a non-WebGL path. */
export function createGL(canvas: HTMLCanvasElement): GLHandle | null {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2", CONTEXT_ATTRS);
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const colorBufferFloat = gl.getExtension("EXT_color_buffer_float");
  const linear = gl.getExtension("OES_texture_float_linear");
  const caps: GLCaps = {
    floatTargets: Boolean(colorBufferFloat),
    // ES 3.0 makes RGBA16F texture-filterable; the extension only matters for
    // full 32-bit float. Treat half-float as filterable when we can render it.
    linearFloat: Boolean(colorBufferFloat) || Boolean(linear),
    maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
  };

  let lastW = -1;
  let lastH = -1;

  return {
    gl,
    caps,
    canvas,
    resize(cssWidth, cssHeight, dpr) {
      const w = Math.max(1, Math.round(cssWidth * dpr));
      const h = Math.max(1, Math.round(cssHeight * dpr));
      if (w === lastW && h === lastH) return false;
      lastW = w;
      lastH = h;
      canvas.width = w;
      canvas.height = h;
      return true;
    },
    dispose() {
      // Contexts are a hard-capped browser resource (~16). Route transitions
      // mount a new field before React commits the unmount of the old one, so
      // releasing eagerly is the difference between working and "too many
      // contexts" after a dozen navigations.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/* ------------------------------------------------------------ programs ---- */

/** The only vertex shader most passes need: a full-screen triangle, no VBO. */
export const FULLSCREEN_VS = /* glsl */ `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  // (0,0) (2,0) (0,2) in UV; the triangle overshoots the viewport on purpose.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("gl: could not create shader");
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "unknown";
    gl.deleteShader(shader);
    throw new Error(`gl: shader compile failed — ${log}`);
  }
  return shader;
}

export interface Pass {
  program: WebGLProgram;
  use(): void;
  /** Cached uniform location; missing/optimised-out uniforms return null. */
  u(name: string): WebGLUniformLocation | null;
  dispose(): void;
}

export function createPass(
  gl: WebGL2RenderingContext,
  fragmentSrc: string,
  vertexSrc: string = FULLSCREEN_VS,
): Pass {
  const vs = compile(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  const program = gl.createProgram();
  if (!program) throw new Error("gl: could not create program");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "unknown";
    gl.deleteProgram(program);
    throw new Error(`gl: program link failed — ${log}`);
  }

  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    use: () => gl.useProgram(program),
    u(name) {
      let loc = cache.get(name);
      if (loc === undefined) {
        loc = gl.getUniformLocation(program, name);
        cache.set(name, loc);
      }
      return loc;
    },
    dispose: () => gl.deleteProgram(program),
  };
}

/** Draw the full-screen triangle. Assumes a Pass built on FULLSCREEN_VS is bound. */
export function drawFullscreen(gl: WebGL2RenderingContext): void {
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ------------------------------------------------------------- targets ---- */

export interface Target {
  fbo: WebGLFramebuffer;
  texture: WebGLTexture;
  width: number;
  height: number;
  /** 1/width, 1/height — the step every stencil-style shader needs. */
  texel: [number, number];
  /** Bind to a texture unit and return that unit, for uniform1i. */
  bind(unit: number): number;
  dispose(): void;
}

export function createTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  filter: number = gl.LINEAR,
): Target {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));

  const texture = gl.createTexture();
  if (!texture) throw new Error("gl: could not create texture");
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);

  const fbo = gl.createFramebuffer();
  if (!fbo) throw new Error("gl: could not create framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    throw new Error(`gl: incomplete framebuffer (0x${status.toString(16)})`);
  }

  return {
    fbo,
    texture,
    width: w,
    height: h,
    texel: [1 / w, 1 / h],
    bind(unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return unit;
    },
    dispose() {
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(texture);
    },
  };
}

/** Ping-pong pair: read the current state, render the next, swap. */
export interface DoubleTarget {
  read: Target;
  write: Target;
  width: number;
  height: number;
  texel: [number, number];
  swap(): void;
  dispose(): void;
}

export function createDoubleTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  filter: number = gl.LINEAR,
): DoubleTarget {
  const a = createTarget(gl, width, height, filter);
  const b = createTarget(gl, width, height, filter);
  return {
    read: a,
    write: b,
    width: a.width,
    height: a.height,
    texel: a.texel,
    swap() {
      const t = this.read;
      this.read = this.write;
      this.write = t;
    },
    dispose() {
      a.dispose();
      b.dispose();
    },
  };
}

/** Bind a target (or the canvas when null) and set the matching viewport. */
export function renderTo(gl: WebGL2RenderingContext, target: Target | null): void {
  if (target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.width, target.height);
  } else {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  }
}

/* --------------------------------------------------------- shared GLSL ---- */

/**
 * Hash/noise used by both fields, so the two effects share one grain
 * signature instead of each inventing its own texture.
 */
export const GLSL_NOISE = /* glsl */ `
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  return fract(p * (p + p));
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y);
}
float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s;
}`;

/* ------------------------------------------------------------- helpers ---- */

/** #rrggbb → normalized rgb. Colours live in CSS/props, never in the shader. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n) || full.length !== 6) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Device-pixel-ratio cap. Every field renders at CSS resolution × this, so the
 * cost of a retina display is bounded and the same on a 5K iMac as on a laptop.
 */
export function cappedDpr(max: number): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, max);
}

/**
 * Quality tier, shared by both fields so a device gets one consistent answer.
 * Read from the device (pointer type, core count) as well as the viewport:
 * a 1280px-wide tablet is not a 1280px-wide desktop.
 */
export type FieldQuality = "high" | "mid" | "low";

export function detectQuality(): FieldQuality {
  if (typeof window === "undefined") return "low";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (window.innerWidth < 768 || (coarse && cores <= 6)) return "low";
  if (window.innerWidth < 1200 || coarse || cores <= 4) return "mid";
  return "high";
}

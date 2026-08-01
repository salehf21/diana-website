/**
 * GPU fluid solver — a Stam-style stable-fluids step on ping-pong half-float
 * targets. It is the engine under the stitch field (motion/stitch-fluid.ts);
 * it renders nothing itself and knows nothing about X marks or colour.
 *
 * Why a real solver rather than a bag of radial stamps: the brief's behaviours
 * — a *connected* trail, directional stretching, curl when the pointer turns,
 * momentum after it stops, gradual settling — are all emergent properties of
 * advection + vorticity + pressure projection. Stamps can fake none of them.
 *
 * Two fields are simulated:
 *   velocity      the fluid itself (sim resolution, cheap)
 *   displacement  a signed vec2 "dye" advected BY the velocity (higher res)
 *
 * The renderer warps the X lattice by `displacement`, not by `velocity`.
 * That distinction is what makes the marks keep their deformation for a beat
 * after the pointer has gone instead of snapping back the moment the velocity
 * field relaxes.
 */

import {
  createDoubleTarget,
  createPass,
  createTarget,
  drawFullscreen,
  renderTo,
  type DoubleTarget,
  type Pass,
  type Target,
} from "./gl";

/* ------------------------------------------------------------- tuning ----- */

export interface FluidTuning {
  /** Cells across the longest axis of the velocity/pressure grid. */
  simResolution: number;
  /** Cells across the longest axis of the advected displacement grid. */
  displacementResolution: number;
  /** Splat radius, in normalized section units (0..1 across the width). */
  pointerRadius: number;
  /** Velocity injected per unit of normalized pointer travel. */
  pointerForce: number;
  /** Scales the pointer's measured velocity before it becomes force. */
  velocityMultiplier: number;
  /** Vorticity confinement — the curl that appears when the pointer turns. */
  curlStrength: number;
  /** Jacobi iterations for the pressure projection. Fewer = softer, cheaper. */
  pressureIterations: number;
  /** Per-second decay of velocity. Higher settles sooner. */
  velocityDissipation: number;
  /** Per-second decay of the displacement field — the trail's lifetime. */
  displacementDissipation: number;
  /** How much of the previous pressure solution is kept as a warm start. */
  pressureDissipation: number;
  /** Displacement injected per unit of pointer travel. */
  pointerDisplacement: number;
}

/**
 * Final tuned values. Every one of these is reachable from the component's
 * props; these are the defaults that shipped (see docs/GPU_FIELDS.md §3).
 */
export const FLUID_TUNING: FluidTuning = {
  simResolution: 128,
  displacementResolution: 256,
  pointerRadius: 0.032,
  pointerForce: 5400,
  velocityMultiplier: 1,
  curlStrength: 26,
  pressureIterations: 18,
  velocityDissipation: 0.9,
  displacementDissipation: 1.35,
  pressureDissipation: 0.82,
  pointerDisplacement: 0.85,
};

/** Low-power tier: no pressure projection, half the grid, shorter memory. */
export const FLUID_TUNING_FLOW: FluidTuning = {
  ...FLUID_TUNING,
  simResolution: 64,
  displacementResolution: 128,
  curlStrength: 16,
  pressureIterations: 0,
  velocityDissipation: 1.4,
  displacementDissipation: 1.9,
};

/* -------------------------------------------------------------- shaders --- */

const F_HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uTexel;
`;

const SPLAT_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform vec2 uValue;
uniform float uRadius;
uniform float uAspect;
void main() {
  vec2 d = vUv - uPoint;
  d.x *= uAspect;
  // Gaussian, not a disc: a disc leaves a visible circular edge, which the
  // brief rules out explicitly.
  float fall = exp(-dot(d, d) / uRadius);
  vec2 base = texture(uTarget, vUv).xy;
  fragColor = vec4(base + uValue * fall, 0.0, 1.0);
}`;

const ADVECT_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
void main() {
  // Semi-Lagrangian back-trace: where did the stuff now here come from?
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  vec4 result = texture(uSource, coord);
  fragColor = result / (1.0 + uDissipation * uDt);
}`;

const DIVERGENCE_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uVelocity;
void main() {
  vec2 C = texture(uVelocity, vUv).xy;
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  // Free-slip walls: reflect the centre sample back at the boundary so the
  // fluid slides along the section edges rather than piling up against them.
  if (vUv.x - uTexel.x < 0.0) L = -C.x;
  if (vUv.x + uTexel.x > 1.0) R = -C.x;
  if (vUv.y - uTexel.y < 0.0) B = -C.y;
  if (vUv.y + uTexel.y > 1.0) T = -C.y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const CURL_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  fragColor = vec4(0.5 * ((R - L) - (T - B)), 0.0, 0.0, 1.0);
}`;

const VORTICITY_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlStrength;
uniform float uDt;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;
  // Push energy back into the small vortices numerical diffusion eats.
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  velocity = clamp(velocity, -1000.0, 1000.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const PRESSURE_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const DECAY_FS = /* glsl */ `${F_HEAD}
uniform sampler2D uTarget;
uniform float uValue;
void main() {
  fragColor = texture(uTarget, vUv) * uValue;
}`;

/* --------------------------------------------------------------- field ---- */

export interface FluidField {
  /** Advance the simulation. `dt` in seconds; internally clamped for stability. */
  step(dt: number): void;
  /**
   * Record a pointer position in normalized section coordinates — x and y both
   * 0..1 with y measured from the TOP, i.e. straight from getBoundingClientRect
   * arithmetic. The flip into GL's bottom-up space happens here, once.
   */
  move(x: number, y: number): void;
  /** Pointer (re)entered: jump the sample cursor without injecting anything. */
  enter(x: number, y: number): void;
  /** Pointer left: stop injecting. Existing momentum keeps running. */
  leave(): void;
  /** Bind the advected displacement field to a texture unit. */
  bindDisplacement(unit: number): number;
  /** Bind the raw velocity field to a texture unit. */
  bindVelocity(unit: number): number;
  /** Aspect ratio the splats are shaped by; update on resize. */
  setAspect(aspect: number): void;
  /** Rough measure of how much energy is left, for idle detection. */
  readonly settled: boolean;
  dispose(): void;
}

const MIN_DT = 1 / 240;
const MAX_DT = 1 / 30;

export function createFluidField(
  gl: WebGL2RenderingContext,
  tuning: FluidTuning,
  aspect: number,
): FluidField {
  const simH = tuning.simResolution;
  const simW = Math.round(simH * Math.max(1, aspect));
  const dispH = tuning.displacementResolution;
  const dispW = Math.round(dispH * Math.max(1, aspect));

  const velocity: DoubleTarget = createDoubleTarget(gl, simW, simH);
  const displacement: DoubleTarget = createDoubleTarget(gl, dispW, dispH);
  const pressure: DoubleTarget = createDoubleTarget(gl, simW, simH, gl.NEAREST);
  const curl: Target = createTarget(gl, simW, simH, gl.NEAREST);
  const divergence: Target = createTarget(gl, simW, simH, gl.NEAREST);

  const passes: Record<string, Pass> = {
    splat: createPass(gl, SPLAT_FS),
    advect: createPass(gl, ADVECT_FS),
    divergence: createPass(gl, DIVERGENCE_FS),
    curl: createPass(gl, CURL_FS),
    vorticity: createPass(gl, VORTICITY_FS),
    pressure: createPass(gl, PRESSURE_FS),
    gradient: createPass(gl, GRADIENT_FS),
    decay: createPass(gl, DECAY_FS),
  };

  let currentAspect = Math.max(0.2, aspect);
  let hasPointer = false;
  // Sample cursor: where the pointer was at the end of the last frame.
  let px = 0.5;
  let py = 0.5;
  // Pending travel accumulated since the last step, in normalized units.
  let tx = 0.5;
  let ty = 0.5;
  let moved = false;
  let energy = 0;

  /** One splat into a double target. `value` is the signed vec2 injected. */
  function splat(
    target: DoubleTarget,
    x: number,
    y: number,
    vx: number,
    vy: number,
    radius: number,
  ): void {
    const p = passes.splat;
    p.use();
    gl.uniform2f(p.u("uTexel"), target.texel[0], target.texel[1]);
    gl.uniform1i(p.u("uTarget"), target.read.bind(0));
    gl.uniform2f(p.u("uPoint"), x, y);
    gl.uniform2f(p.u("uValue"), vx, vy);
    gl.uniform1f(p.u("uRadius"), radius * radius);
    gl.uniform1f(p.u("uAspect"), currentAspect);
    renderTo(gl, target.write);
    drawFullscreen(gl);
    target.swap();
  }

  /**
   * Walk from the previous sample to the current one, dropping splats at a
   * fixed spacing. This is the difference between a continuous trail and a
   * row of discrete blobs when the pointer is thrown across the section.
   */
  function injectTravel(): void {
    const dx = tx - px;
    const dy = ty - py;
    // Positions are UV (x normalised by width, y by height), but every vector
    // quantity has to be isotropic: the sim grid, the advection step and the
    // display's q space are all measured in units of the section's HEIGHT, so
    // an x-delta must be multiplied by the aspect before it becomes a force or
    // a displacement. Without this the field tracks a diagonal drag at the
    // wrong slope — measured at 443px of travel for 263px of cursor on a
    // 1440×691 section (docs/GPU_FIELDS.md §6).
    const ax = dx * currentAspect;
    const dist = Math.hypot(ax, dy);
    if (dist < 1e-5) return;

    const spacing = tuning.pointerRadius * 0.6;
    const steps = Math.min(28, Math.max(1, Math.ceil(dist / spacing)));
    const fx = ax * tuning.pointerForce * tuning.velocityMultiplier;
    const fy = dy * tuning.pointerForce * tuning.velocityMultiplier;
    // Spread the impulse across the sub-steps so a fast flick is one long
    // stroke of the same total force, not N full-strength stamps. Keeping the
    // total constant makes injected force scale linearly with pointer speed;
    // per-stamp full strength would scale with speed squared and blow out.
    const share = 1 / steps;
    // Displacement is directional and saturating: the trail has a consistent
    // amplitude along its whole length, and a violent flick does not fold the
    // lattice back through itself.
    const dirX = ax / dist;
    const dirY = dy / dist;
    const push = Math.min(0.14, dist) * tuning.pointerDisplacement;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const sx = px + dx * t;
      const sy = py + dy * t;
      splat(velocity, sx, sy, fx * share, fy * share, tuning.pointerRadius);
      splat(displacement, sx, sy, dirX * push, dirY * push, tuning.pointerRadius * 1.15);
    }

    energy = Math.min(1, energy + dist * 6);
    px = tx;
    py = ty;
  }

  function runPass(
    p: Pass,
    target: Target,
    texel: [number, number],
    setup: () => void,
  ): void {
    p.use();
    gl.uniform2f(p.u("uTexel"), texel[0], texel[1]);
    setup();
    renderTo(gl, target);
    drawFullscreen(gl);
  }

  function step(rawDt: number): void {
    const dt = Math.min(MAX_DT, Math.max(MIN_DT, rawDt));
    gl.disable(gl.BLEND);

    if (moved) {
      injectTravel();
      moved = false;
    }

    const st = velocity.texel;

    // Vorticity: measure curl, then feed it back so eddies survive advection.
    if (tuning.curlStrength > 0) {
      runPass(passes.curl, curl, st, () => {
        gl.uniform1i(passes.curl.u("uVelocity"), velocity.read.bind(0));
      });
      runPass(passes.vorticity, velocity.write, st, () => {
        gl.uniform1i(passes.vorticity.u("uVelocity"), velocity.read.bind(0));
        gl.uniform1i(passes.vorticity.u("uCurl"), curl.bind(1));
        gl.uniform1f(passes.vorticity.u("uCurlStrength"), tuning.curlStrength);
        gl.uniform1f(passes.vorticity.u("uDt"), dt);
      });
      velocity.swap();
    }

    // Projection: make the field divergence-free so it reads as a liquid
    // rather than as a cloud of independent pushes.
    if (tuning.pressureIterations > 0) {
      runPass(passes.divergence, divergence, st, () => {
        gl.uniform1i(passes.divergence.u("uVelocity"), velocity.read.bind(0));
      });
      runPass(passes.decay, pressure.write, st, () => {
        gl.uniform1i(passes.decay.u("uTarget"), pressure.read.bind(0));
        gl.uniform1f(passes.decay.u("uValue"), tuning.pressureDissipation);
      });
      pressure.swap();

      for (let i = 0; i < tuning.pressureIterations; i++) {
        runPass(passes.pressure, pressure.write, st, () => {
          gl.uniform1i(passes.pressure.u("uPressure"), pressure.read.bind(0));
          gl.uniform1i(passes.pressure.u("uDivergence"), divergence.bind(1));
        });
        pressure.swap();
      }

      runPass(passes.gradient, velocity.write, st, () => {
        gl.uniform1i(passes.gradient.u("uPressure"), pressure.read.bind(0));
        gl.uniform1i(passes.gradient.u("uVelocity"), velocity.read.bind(1));
      });
      velocity.swap();
    }

    // Advection. Both fields move through the *velocity* grid, so uTexel stays
    // the velocity texel even when advecting the finer displacement field.
    runPass(passes.advect, velocity.write, st, () => {
      gl.uniform1i(passes.advect.u("uVelocity"), velocity.read.bind(0));
      gl.uniform1i(passes.advect.u("uSource"), velocity.read.bind(0));
      gl.uniform1f(passes.advect.u("uDt"), dt);
      gl.uniform1f(passes.advect.u("uDissipation"), tuning.velocityDissipation);
    });
    velocity.swap();

    runPass(passes.advect, displacement.write, st, () => {
      gl.uniform1i(passes.advect.u("uVelocity"), velocity.read.bind(0));
      gl.uniform1i(passes.advect.u("uSource"), displacement.read.bind(1));
      gl.uniform1f(passes.advect.u("uDt"), dt);
      gl.uniform1f(passes.advect.u("uDissipation"), tuning.displacementDissipation);
    });
    displacement.swap();

    // Slow enough that the solver keeps running for ~4 s after the last
    // input — by then the displacement field has decayed below a pixel, so
    // the field settles rather than freezing mid-deformation.
    energy = Math.max(0, energy - dt * 0.22);
  }

  return {
    step,
    move(x, y) {
      tx = x;
      ty = 1 - y;
      if (!hasPointer) {
        hasPointer = true;
        px = tx;
        py = ty;
        return;
      }
      moved = true;
    },
    enter(x, y) {
      hasPointer = true;
      px = tx = x;
      py = ty = 1 - y;
      moved = false;
    },
    leave() {
      hasPointer = false;
      moved = false;
    },
    bindDisplacement: (unit) => displacement.read.bind(unit),
    bindVelocity: (unit) => velocity.read.bind(unit),
    setAspect(a) {
      currentAspect = Math.max(0.2, a);
    },
    get settled() {
      // `moved` has to be part of this. The energy counter is only raised
      // inside step(), so a settled field that gets a fresh pointer sample
      // would never wake up: step() would not run, injectTravel() would never
      // fire, and energy would stay at zero for the life of the page.
      return !moved && energy <= 0.001;
    },
    dispose() {
      for (const p of Object.values(passes)) p.dispose();
      velocity.dispose();
      displacement.dispose();
      pressure.dispose();
      curl.dispose();
      divergence.dispose();
    },
  };
}

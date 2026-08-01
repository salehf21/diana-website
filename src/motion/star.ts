/**
 * The star mark — one shape, three renderers.
 *
 * The home hero draws the same mark in three places that must agree exactly:
 * the canvas halftone that forms the Wadi Rum photograph (motion/stitch.ts),
 * the WebGL lattice the liquid drags around (motion/stitch-fluid.ts), and the
 * 2D fallback painted when there is no WebGL2 or the visitor asked for reduced
 * motion. Defining the geometry once here is what keeps a phone on a software
 * driver showing the same star as a desktop running the fluid solver.
 *
 * The shape is a four-pointed star: tips on the axes, concave sides pulled in
 * to a waist of 0.354 × the tip radius. Four points rather than five because
 * the tips then sit on the same axes the stitch grid runs on — the field reads
 * as the site's cross-stitch canvas with a light at each intersection, not as
 * clip-art sprinkled over a photograph.
 *
 * It is also, geometrically, where the X already was: an X is two diagonal
 * strokes through a cell, and this is the same cell with its ink pulled onto
 * the axes instead. That is why the liquid keeps working on it unchanged —
 * the flow still squeezes the intra-cell coordinate, so a star smears into a
 * comet along the current exactly as the cross used to shear.
 */

/**
 * Boundary radius of the unit star along a unit direction, 0 < r ≤ 1.
 *
 * The star is the superellipse |x|^½ + |y|^½ = 1, whose polar form is
 * ρ(n) = 1 / (√|nx| + √|ny|)², so this is exact rather than approximated: 1 at
 * the four tips, 0.3536 at the four waists. The half-power is what makes the
 * sides concave — at exponent 1 this is a diamond and at 2 a circle.
 *
 * Kept pure and DOM-free so it can be unit-tested against both the canvas path
 * and the GLSL below, which are otherwise impossible to compare.
 */
export function starRadius(nx: number, ny: number): number {
  const k = Math.sqrt(Math.abs(nx)) + Math.sqrt(Math.abs(ny));
  return 1 / (k * k);
}

/**
 * One star as a canvas path, tips at distance `r` from (cx, cy).
 *
 * Four quadratic curves whose control point is the centre of the star itself.
 * That is not an approximation of the curve above — a quadratic from a tip to
 * its neighbour with the control at the origin passes through 0.3536 r at its
 * midpoint, which is the waist the polar form gives. Two definitions of the
 * same outline, which is why the raster and the shader match.
 *
 * Leaves the path open: the caller fills or strokes it, and callers that draw
 * thousands of cells per frame batch many stars into one path.
 */
export function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
}

/**
 * The same star for the fragment shader: an approximate signed distance,
 * negative inside, measured radially from the centre.
 *
 * Radial rather than true Euclidean distance because the exact one has no
 * closed form here and the difference only shows within a pixel of the four
 * tips. Every consumer uses it for a smoothstep across the edge, where the
 * radial measure is the correct one anyway.
 */
export const GLSL_STAR = /* glsl */ `
float starDist(vec2 p, float r) {
  float len = length(p);
  if (len < 1e-5) return -r;
  vec2 n = p / len;
  float k = sqrt(abs(n.x)) + sqrt(abs(n.y));
  return len - r / (k * k);
}
`;

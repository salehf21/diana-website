import { describe, expect, it } from "vitest";

import { starRadius, starPath } from "./star";

/**
 * The star is drawn three ways — a canvas path, a GLSL distance function and a
 * static fallback — and the whole point of motion/star.ts is that all three are
 * the same shape. These tests pin the two properties that would let them drift
 * apart silently: where the tips are, and where the waist is.
 */
describe("starRadius", () => {
  it("puts the four tips on the axes at the full radius", () => {
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      expect(starRadius(x, y)).toBeCloseTo(1, 12);
    }
  });

  it("pulls the waist to 0.3536 on the diagonals", () => {
    const d = Math.SQRT1_2;
    // The canvas path draws a quadratic from tip to tip with its control point
    // at the centre, whose midpoint is at 0.25·√2 = 0.35355. If this number
    // ever moves, the shader and the canvas are drawing different stars.
    for (const [x, y] of [
      [d, d],
      [-d, d],
      [d, -d],
      [-d, -d],
    ]) {
      expect(starRadius(x, y)).toBeCloseTo(0.353553, 6);
    }
  });

  it("is concave — every off-axis direction sits inside the diamond", () => {
    // A diamond (|x|+|y|=1) is the exponent-1 case; the star must be strictly
    // inside it everywhere except at the tips, which is what makes it a star.
    for (let deg = 1; deg < 90; deg++) {
      const a = (deg * Math.PI) / 180;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      const diamond = 1 / (Math.abs(nx) + Math.abs(ny));
      expect(starRadius(nx, ny)).toBeLessThan(diamond);
    }
  });

  it("falls monotonically from tip to waist", () => {
    let previous = Infinity;
    for (let deg = 0; deg <= 45; deg++) {
      const a = (deg * Math.PI) / 180;
      const r = starRadius(Math.cos(a), Math.sin(a));
      expect(r).toBeLessThanOrEqual(previous + 1e-12);
      previous = r;
    }
  });
});

describe("starPath", () => {
  it("draws one closed subpath per star: a move and four curves", () => {
    const calls: string[] = [];
    const ctx = {
      moveTo: () => calls.push("moveTo"),
      quadraticCurveTo: () => calls.push("quad"),
    } as unknown as CanvasRenderingContext2D;
    starPath(ctx, 10, 10, 4);
    expect(calls).toEqual(["moveTo", "quad", "quad", "quad", "quad"]);
  });

  it("ends where it started, so a batched fill closes it implicitly", () => {
    const points: number[][] = [];
    const ctx = {
      moveTo: (x: number, y: number) => points.push([x, y]),
      quadraticCurveTo: (_cx: number, _cy: number, x: number, y: number) =>
        points.push([x, y]),
    } as unknown as CanvasRenderingContext2D;
    starPath(ctx, 10, 20, 4);
    expect(points.at(-1)).toEqual(points[0]);
    // And the four tips are exactly ±r on the axes from the centre.
    expect(points.slice(0, 4)).toEqual([
      [10, 16],
      [14, 20],
      [10, 24],
      [6, 20],
    ]);
  });
});

import { describe, expect, it } from "vitest";

import { cropRect } from "./glyph-atlas";

/**
 * The one thing that must never happen in the atlas: a crop that reaches
 * outside its own cell. The cells are adjacent, so a rect that overruns by a
 * single texel starts sampling the neighbouring letter and the "fragment"
 * becomes two half-letters — which would read as invented Arabic text.
 */
const CELL: [number, number, number, number] = [0.25, 0.5, 0.5, 1];

describe("cropRect", () => {
  it("returns the whole cell when nothing is cropped", () => {
    expect(cropRect(CELL, 0, 0.3, 0.7)).toEqual(CELL);
  });

  it("never leaves the source cell, for any crop or placement", () => {
    for (let a = 0; a <= 1.4; a += 0.1) {
      for (const rx of [0, 0.25, 0.5, 0.75, 1]) {
        for (const ry of [0, 0.5, 1]) {
          const [x0, y0, x1, y1] = cropRect(CELL, a, rx, ry);
          expect(x0).toBeGreaterThanOrEqual(CELL[0] - 1e-9);
          expect(y0).toBeGreaterThanOrEqual(CELL[1] - 1e-9);
          expect(x1).toBeLessThanOrEqual(CELL[2] + 1e-9);
          expect(y1).toBeLessThanOrEqual(CELL[3] + 1e-9);
          expect(x1).toBeGreaterThan(x0);
          expect(y1).toBeGreaterThan(y0);
        }
      }
    }
  });

  it("caps how hard a fragment can be cropped, so it stays a stroke", () => {
    const [x0, , x1] = cropRect(CELL, 5, 0.5, 0.5);
    const width = x1 - x0;
    // 45% of the cell is the floor; below that a fragment reads as a blob.
    expect(width).toBeCloseTo((CELL[2] - CELL[0]) * 0.45, 6);
  });

  it("places the crop window by the given fraction", () => {
    const left = cropRect(CELL, 0.5, 0, 0);
    const right = cropRect(CELL, 0.5, 1, 0);
    expect(left[0]).toBeCloseTo(CELL[0], 6);
    expect(right[2]).toBeCloseTo(CELL[2], 6);
    expect(right[0]).toBeGreaterThan(left[0]);
  });
});

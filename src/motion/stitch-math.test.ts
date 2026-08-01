import { describe, expect, it } from "vitest";

import {
  cellProgress,
  checkerMotif,
  computeGrid,
  lumToStitchScale,
  motifRevealOrder,
} from "./stitch-math";

describe("computeGrid", () => {
  it("produces square cells that tile the width exactly", () => {
    const g = computeGrid(1440, 900, 34);
    expect(g.cols * g.cell).toBeCloseTo(1440, 6);
    expect(g.rows * g.cell).toBeGreaterThanOrEqual(900);
    expect(g.cols).toBe(Math.round(1440 / 34));
  });

  it("never degenerates below 2×2", () => {
    const g = computeGrid(10, 5, 400);
    expect(g.cols).toBeGreaterThanOrEqual(2);
    expect(g.rows).toBeGreaterThanOrEqual(2);
  });
});

describe("motifRevealOrder", () => {
  const grid = computeGrid(400, 300, 40);
  const motif = checkerMotif();

  it("returns one start per cell, all within 0..1", () => {
    const starts = motifRevealOrder(grid, motif);
    expect(starts).toHaveLength(grid.cols * grid.rows);
    for (const s of starts) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("sweeps diagonally: last cell starts later than first", () => {
    const starts = motifRevealOrder(grid, { cols: 1, rows: 1, weights: [0] });
    expect(starts[starts.length - 1]).toBeGreaterThan(starts[0]);
  });

  it("motif-marked cells lead their unmarked neighbors on the same diagonal", () => {
    // Motif cell (0,0) weighted 1 vs (1,... ) same diagonal cell unweighted.
    const g = { cols: 3, rows: 3, cell: 10 };
    const lead = motifRevealOrder(g, { cols: 3, rows: 3, weights: [0, 1, 0, 0, 0, 0, 0, 0, 0] });
    // cells (1,0) index 1 [weight 1] and (0,1) index 3 [weight 0] share diagonal 1.
    expect(lead[1]).toBeLessThan(lead[3]);
  });

  it("direction -1 reverses the sweep", () => {
    const flat = { cols: 1, rows: 1, weights: [0] };
    const fwd = motifRevealOrder(grid, flat, 1);
    const rev = motifRevealOrder(grid, flat, -1);
    expect(fwd[0]).toBeLessThan(fwd[fwd.length - 1]);
    expect(rev[0]).toBeGreaterThan(rev[rev.length - 1]);
  });
});

describe("lumToStitchScale", () => {
  it("maps dark to big stitches and light to small", () => {
    expect(lumToStitchScale(0)).toBeGreaterThan(lumToStitchScale(1));
    expect(lumToStitchScale(0)).toBeCloseTo(0.95);
    expect(lumToStitchScale(1)).toBeCloseTo(0.12);
  });

  it("clamps out-of-range luminance", () => {
    expect(lumToStitchScale(-3)).toBe(lumToStitchScale(0));
    expect(lumToStitchScale(7)).toBe(lumToStitchScale(1));
  });
});

describe("cellProgress", () => {
  it("is 0 before start, 1 after start+span, monotonic between", () => {
    expect(cellProgress(0.1, 0.5)).toBe(0);
    expect(cellProgress(0.5, 0.5)).toBe(0);
    expect(cellProgress(0.59, 0.5, 0.18)).toBeCloseTo(0.5);
    expect(cellProgress(0.7, 0.5, 0.18)).toBe(1);
  });
});

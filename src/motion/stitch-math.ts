/**
 * Pure math for the stitch system (DESIGN_REVISIONS §1) — no DOM, unit-tested.
 *
 * The stitch grid is square-count: cells are always square, sized from a target
 * cell CSS size, so the grid reads as cross-stitch canvas, never as
 * screen-proportional rectangles.
 */

export interface StitchGrid {
  cols: number;
  rows: number;
  /** Cell size in px that exactly tiles the width. */
  cell: number;
}

/** Square-count grid covering width×height with ~targetCell px cells. */
export function computeGrid(width: number, height: number, targetCell: number): StitchGrid {
  const cols = Math.max(2, Math.round(width / targetCell));
  const cell = width / cols;
  const rows = Math.max(2, Math.ceil(height / cell));
  return { cols, rows, cell };
}

/**
 * Reveal order for a wipe: cells sorted by a motif-weighted sweep. `motif` is a
 * grid of 0..1 weights (sampled from the real tatreez horse bitmap) tiled over
 * the target grid; motif-marked cells lead their neighborhood, so the wipe
 * front carries the pattern instead of a flat diagonal.
 * Returns, per cell index (row-major), its normalized start time 0..1.
 */
export function motifRevealOrder(
  grid: StitchGrid,
  motif: { cols: number; rows: number; weights: number[] },
  direction: 1 | -1 = 1,
): number[] {
  const { cols, rows } = grid;
  const starts = new Array<number>(cols * rows);
  const diagMax = cols + rows - 2 || 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const diag = direction === 1 ? c + r : diagMax - (c + r);
      const base = diag / diagMax;
      const mc = c % motif.cols;
      const mr = r % motif.rows;
      const w = motif.weights[mr * motif.cols + mc] ?? 0;
      // Motif cells lead by up to 12% of the sweep; clamp keeps 0..1.
      starts[r * cols + c] = Math.min(1, Math.max(0, base - w * 0.12));
    }
  }
  return starts;
}

/** Fallback motif when the bitmap hasn't loaded: mild checker so the wipe still stitches. */
export function checkerMotif(size = 4): { cols: number; rows: number; weights: number[] } {
  const weights: number[] = [];
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) weights.push((r + c) % 2 === 0 ? 0.6 : 0.1);
  return { cols: size, rows: size, weights };
}

/**
 * Media raster mapping: luminance 0..1 → stitch scale 0..1. Dark pixels get big
 * stitches (dense thread), light pixels small — the 2D analogue of a halftone.
 */
export function lumToStitchScale(luminance: number, minScale = 0.12, maxScale = 0.95): number {
  const l = Math.min(1, Math.max(0, luminance));
  return maxScale - (maxScale - minScale) * l;
}

/**
 * Wipe progress → per-cell scale. `start` is the cell's normalized start time,
 * `span` how long one cell's pop takes within the 0..1 timeline.
 */
export function cellProgress(progress: number, start: number, span = 0.18): number {
  if (progress <= start) return 0;
  return Math.min(1, (progress - start) / span);
}

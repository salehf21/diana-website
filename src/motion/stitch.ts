/**
 * The stitch renderer — the site's signature system (DESIGN_REVISIONS §1).
 * One 2D-canvas implementation, two modes:
 *  - wipe: full-viewport transition overlay (loader exit, route transitions),
 *    drawn as X-stitches — two diagonal strokes per square cell
 *  - raster: media drawn as a halftone of four-pointed stars that resolves
 *    toward photography
 * Never per-cell DOM.
 *
 * The two modes deliberately no longer draw the same mark. The wipe is the
 * site's transition identity and is unchanged; the star belongs to the home
 * hero, which is the only place the raster is mounted.
 */

import { starPath } from "./star";
import {
  cellProgress,
  checkerMotif,
  computeGrid,
  lumToStitchScale,
  motifRevealOrder,
  type StitchGrid,
} from "./stitch-math";

export interface Motif {
  cols: number;
  rows: number;
  weights: number[];
}

let motifCache: Motif | null = null;

/** Load the real tatreez motif bitmap once (red-channel threshold). */
export async function loadMotif(url = "/assets/authored/motif-horse.png"): Promise<Motif> {
  if (motifCache) return motifCache;
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    const weights: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      // Red motif pixels (horse) → 1, black accents → 0.8, ground → 0.
      const isRed = r > 140 && r > g * 1.6 && r > b * 1.6;
      const isDark = r < 90 && g < 90 && b < 90;
      weights.push(isRed ? 1 : isDark ? 0.8 : 0);
    }
    motifCache = { cols: c.width, rows: c.height, weights };
  } catch {
    motifCache = checkerMotif();
  }
  return motifCache;
}

/**
 * Tip radius of a cell's star, in half-cell units, at full weight.
 *
 * This is the number the halftone lives or dies by, and it is set by measuring
 * the dark end rather than the light one. The thread is near-black on a dark
 * photograph, so in the shadows the star itself is invisible and what the eye
 * actually reads is the ground *between* the stars. At 1.25 the tips overlap
 * their neighbours and that ground breaks into a lattice of rounded squares —
 * wallpaper, not a picture. At 0.82 the tips stop well short of the cell edge,
 * the ground stays continuous, and the photograph carries through it.
 *
 * Nothing is lost in the highlights, where the halftone does its real work: a
 * small black star on light cloth reads as a star at any of these values.
 */
const STAR_REACH = 0.82;

function drawX(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  half: number,
  stroke: number,
): void {
  ctx.lineWidth = stroke;
  ctx.beginPath();
  ctx.moveTo(cx - half, cy - half);
  ctx.lineTo(cx + half, cy + half);
  ctx.moveTo(cx + half, cy - half);
  ctx.lineTo(cx - half, cy + half);
  ctx.stroke();
}

/* ------------------------------------------------------------------ wipe -- */

export interface StitchWipe {
  canvas: HTMLCanvasElement;
  /** Draw at progress p (0 = clear, 1 = fully covered). */
  draw(p: number): void;
  resize(): void;
  destroy(): void;
}

/**
 * Full-viewport wipe overlay. `color` is the covering ground; stitches pop in
 * motif-led diagonal order. Use progress 0→1 to cover, then swap content and
 * run 1→0 (or rebuild with direction -1) to reveal.
 */
export function createStitchWipe(
  container: HTMLElement,
  options: { color?: string; thread?: string; cellPx?: number; direction?: 1 | -1 } = {},
): StitchWipe {
  const { color = "#1a1614", thread = "#a34a24", cellPx = 34, direction = 1 } = options;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:block;";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;

  let grid: StitchGrid;
  let starts: number[] = [];
  let motif: Motif = motifCache ?? checkerMotif();
  void loadMotif().then((m) => {
    motif = m;
    build();
  });

  function build(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grid = computeGrid(window.innerWidth, window.innerHeight, cellPx);
    starts = motifRevealOrder(grid, motif, direction);
  }
  build();

  let last = -1;
  function draw(p: number): void {
    last = p;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    if (p <= 0) return;
    const { cols, rows, cell } = grid;
    const half = cell / 2;
    ctx.strokeStyle = thread;
    ctx.lineCap = "square";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cp = cellProgress(p, starts[r * cols + c]);
        if (cp <= 0) continue;
        const x = c * cell;
        const y = r * cell;
        if (cp >= 1) {
          // Settled cell: solid ground square (the wipe's covering surface).
          ctx.fillStyle = color;
          ctx.fillRect(x - 0.5, y - 0.5, cell + 1, cell + 1);
        } else {
          // Popping cell: X-stitch grows, then the square fills behind it.
          ctx.fillStyle = color;
          ctx.globalAlpha = cp * cp;
          ctx.fillRect(x - 0.5, y - 0.5, cell + 1, cell + 1);
          ctx.globalAlpha = 1;
          drawX(ctx, x + half, y + half, half * cp * 0.82, Math.max(1.5, cell * 0.14));
        }
      }
    }
  }

  const resize = (): void => {
    build();
    if (last >= 0) draw(last);
  };

  return {
    canvas,
    draw,
    resize,
    destroy() {
      canvas.remove();
    },
  };
}

/* ---------------------------------------------------------------- raster -- */

export interface StitchRaster {
  canvas: HTMLCanvasElement;
  /** p: 0 = pure stitches, 1 = photograph fully resolved. */
  draw(p: number): void;
  /** Re-sample after resize. */
  resize(): void;
  ready: Promise<void>;
  destroy(): void;
}

/**
 * Renders an image THROUGH the stitch grid inside `host` (canvas fills host).
 * At p=0 the picture is a pure star halftone on ground; as p→1 the photograph
 * crossfades in and the stars shrink away. Cover-fit sampling.
 */
export function createStitchRaster(
  host: HTMLElement,
  imageUrl: string,
  options: { ground?: string | null; thread?: string; cellPx?: number } = {},
): StitchRaster {
  // `ground: null` leaves the canvas transparent so the raster can be
  // composited over another layer — the home hero stacks it on the liquid
  // stitch field, and an opaque fill would hide it completely.
  const { ground = "#1a1614", thread = "#080806", cellPx = 26 } = options;
  const canvas = document.createElement("canvas");
  // Decorative: it must never be a pointer target. It covers the whole host,
  // so without this it sits between the visitor and anything beneath it — and
  // in the home hero there is now a liquid field directly underneath.
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;

  const img = new Image();
  img.src = imageUrl;
  let grid: StitchGrid = { cols: 2, rows: 2, cell: 1 };
  let lum: Float32Array = new Float32Array(4);
  let tint: string[] = [];
  let w = 0;
  let h = 0;

  const sample = (): void => {
    const rect = host.getBoundingClientRect();
    w = Math.max(2, rect.width);
    h = Math.max(2, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grid = computeGrid(w, h, cellPx);
    if (!img.naturalWidth) return;
    // Cover-fit draw into a sampling canvas at grid resolution.
    const sc = document.createElement("canvas");
    sc.width = grid.cols;
    sc.height = grid.rows;
    const sctx = sc.getContext("2d", { willReadFrequently: true })!;
    const scale = Math.max(sc.width / img.naturalWidth, sc.height / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    sctx.drawImage(img, (sc.width - dw) / 2, (sc.height - dh) / 2, dw, dh);
    const { data } = sctx.getImageData(0, 0, sc.width, sc.height);
    lum = new Float32Array(grid.cols * grid.rows);
    tint = new Array(grid.cols * grid.rows);
    for (let i = 0; i < lum.length; i++) {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      tint[i] = `rgb(${r},${g},${b})`;
    }
  };

  const ready = img
    .decode()
    .then(sample)
    .catch(() => undefined);

  let last = 0;
  function draw(p: number): void {
    last = p;
    ctx.clearRect(0, 0, w, h);
    if (ground) {
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w, h);
    }
    const { cols, rows, cell } = grid;
    const half = cell / 2;
    // Photograph layer.
    if (img.naturalWidth && p > 0) {
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.globalAlpha = Math.min(1, p * 1.15);
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }
    // Stitch layer shrinks away as the photo resolves.
    const stitchAlpha = 1 - p;
    if (stitchAlpha <= 0.01) return;
    ctx.globalAlpha = stitchAlpha;
    /*
     * The halftone. Every cell holds one star, upright, at the same grid the
     * cross-stitches sat on; what varies with the photograph's luminance is the
     * star's size. `lumToStitchScale` already returns the dark-is-bigger curve
     * the crosses used, so the portrait resolves exactly as it did.
     *
     * Deliberately not jittered. A star field in the sky is scattered, but a
     * halftone is not a sky — it is an image, and the regularity of the grid is
     * what lets the eye read a face out of it. The variation the composition
     * needs comes from the luminance, and the scattering comes from the liquid
     * lattice underneath, which is on a much coarser grid.
     */
    // While the picture is still mostly thread every star is the same colour,
    // so the whole frame can go into one path and one fill. Past that the stars
    // take the photograph's own colours and each needs its own.
    const uniform = p < 0.35;
    if (uniform) {
      ctx.fillStyle = thread;
      ctx.beginPath();
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const s = lumToStitchScale(lum[i] ?? 0.5) * (1 - p * 0.6);
        const radius = half * s * STAR_REACH;
        // Below about half a pixel a star is a grey speck; skipping it is both
        // faster and cleaner than drawing a sub-pixel smudge.
        if (radius < 0.5) continue;
        if (!uniform) {
          ctx.fillStyle = tint[i] ?? thread;
          ctx.beginPath();
        }
        starPath(ctx, c * cell + half, r * cell + half, radius);
        if (!uniform) ctx.fill();
      }
    }
    if (uniform) ctx.fill();
    ctx.globalAlpha = 1;
  }

  return {
    canvas,
    draw,
    resize() {
      sample();
      draw(last);
    },
    ready,
    destroy() {
      canvas.remove();
    },
  };
}

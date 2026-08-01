/**
 * Arabic letterform atlas for the scanline flock.
 *
 * The scene needs Arabic *forms*, not Arabic *text*. Every cell here is a
 * single isolated letter or an abstract stroke — never a word, a phrase, or
 * anything that could be read as language. The renderer then cuts each cell
 * into vertical scanlines and rectangular blocks and frequently samples only a
 * sub-rectangle of it, so what reaches the screen is a fragment of a curve
 * with the character of Arabic calligraphy rather than a glyph sitting on the
 * page in a font.
 *
 * The letters are drawn once into a canvas and uploaded as one texture; there
 * is no live text rendering, no DOM text, and no per-frame canvas work.
 */

/** Isolated letters chosen for shape, not meaning: bowls, teeth, a loop, a tail. */
const LETTERS = ["ع", "ح", "م", "ن", "س", "ص", "ل", "لا"];

const CELL = 256;
const COLUMNS = 4;

export interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  /** Per cell: [u0, v0, u1, v1] in texture space, v measured from the top. */
  rects: Array<[number, number, number, number]>;
}

/** Isolated letters, exported so the static fallback speaks the same language. */
export const GLYPH_LETTERS: readonly string[] = LETTERS;

/** The Arabic family the page is already using, read from the CSS variable. */
export function arabicFamily(): string {
  if (typeof window === "undefined") return "sans-serif";
  const declared = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-arabic")
    .trim();
  return declared ? `${declared}, sans-serif` : "sans-serif";
}

/**
 * Two abstract cells that are not letters at all: the dot/diacritic system,
 * and a bare calligraphic stroke. They give the scene fragments that read as
 * Arabic mark-making without being any particular character.
 */
function drawDots(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#fff";
  const r = CELL * 0.055;
  const dots: Array<[number, number]> = [
    [0.34, 0.4],
    [0.5, 0.32],
    [0.66, 0.4],
    [0.5, 0.66],
  ];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(x + dx * CELL, y + dy * CELL, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStroke(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.strokeStyle = "#fff";
  ctx.lineCap = "round";
  // A single sweeping curve with a swelling nib, the way a qalam thins into
  // the exit stroke.
  for (let i = 0; i < 7; i++) {
    ctx.lineWidth = CELL * (0.09 - i * 0.011);
    ctx.beginPath();
    ctx.moveTo(x + CELL * 0.16, y + CELL * (0.62 + i * 0.004));
    ctx.bezierCurveTo(
      x + CELL * 0.34,
      y + CELL * (0.2 + i * 0.006),
      x + CELL * 0.68,
      y + CELL * (0.86 - i * 0.006),
      x + CELL * 0.88,
      y + CELL * (0.38 + i * 0.004),
    );
    ctx.stroke();
  }
}

/**
 * Build the atlas. Call after `document.fonts.ready` so the letters render in
 * the page's Arabic family rather than a fallback.
 */
export function buildGlyphAtlas(): GlyphAtlas | null {
  if (typeof document === "undefined") return null;
  const cells = LETTERS.length + 2;
  const rows = Math.ceil(cells / COLUMNS);
  const canvas = document.createElement("canvas");
  canvas.width = COLUMNS * CELL;
  canvas.height = rows * CELL;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";

  const rects: GlyphAtlas["rects"] = [];
  const family = arabicFamily();

  for (let i = 0; i < cells; i++) {
    const cx = (i % COLUMNS) * CELL;
    const cy = Math.floor(i / COLUMNS) * CELL;
    if (i < LETTERS.length) {
      ctx.font = `600 ${Math.round(CELL * 0.62)}px ${family}`;
      ctx.fillText(LETTERS[i], cx + CELL / 2, cy + CELL / 2);
    } else if (i === LETTERS.length) {
      drawDots(ctx, cx, cy);
    } else {
      drawStroke(ctx, cx, cy);
    }
    rects.push([
      cx / canvas.width,
      cy / canvas.height,
      (cx + CELL) / canvas.width,
      (cy + CELL) / canvas.height,
    ]);
  }

  return { canvas, rects };
}

/**
 * A sub-rectangle of one cell — the "cropped curve" case. `amount` 0 keeps the
 * whole cell, 1 crops hard. Kept here so the cropping stays inside the atlas
 * module and can never wander outside a cell into a neighbouring letter.
 */
export function cropRect(
  rect: [number, number, number, number],
  amount: number,
  rx: number,
  ry: number,
): [number, number, number, number] {
  const keep = 1 - Math.min(0.55, Math.max(0, amount));
  const w = (rect[2] - rect[0]) * keep;
  const h = (rect[3] - rect[1]) * keep;
  const x = rect[0] + (rect[2] - rect[0] - w) * rx;
  const y = rect[1] + (rect[3] - rect[1] - h) * ry;
  return [x, y, x + w, y + h];
}

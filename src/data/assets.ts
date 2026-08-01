import manifest from "./asset-manifest.json";

/**
 * Typed access to the generated asset manifest (scripts/build-assets.mjs).
 * Keys are `<dir-slug>/<file-slug>`; every entry carries intrinsic dimensions
 * so display caps (lib/display-caps.ts) are enforceable.
 */

export interface AssetVariant {
  width: number;
  src: string;
}

export interface AssetEntry {
  original: string;
  originalBytes: number;
  width: number;
  height: number;
  variants: AssetVariant[];
}

const entries = manifest as Record<string, AssetEntry>;

export function asset(key: string): AssetEntry {
  const entry = entries[key];
  if (!entry) throw new Error(`Unknown asset key: ${key}`);
  return entry;
}

export function srcOf(key: string, preferredWidth = 1280): string {
  const entry = asset(key);
  const sorted = [...entry.variants].sort((a, b) => a.width - b.width);
  return (sorted.find((v) => v.width >= preferredWidth) ?? sorted[sorted.length - 1]).src;
}

export function srcSetOf(key: string): string {
  return asset(key)
    .variants.map((v) => `${v.src} ${v.width}w`)
    .join(", ");
}

/** Authored derivative (scripts/build-crops.mjs) — fixed widths 640/1280/2400. */
export function authored(name: string, width: 1280 | 2400 | 640 = 1280): string {
  return `/assets/authored/${name}-${width}.webp`;
}

/** Widths actually generated per authored crop (source-limited). */
const AUTHORED_WIDTHS: Record<string, number[]> = {
  "igw-detail-stitch": [640, 1280, 2400],
  "zad-detail-jameed": [640, 1280, 2400],
  "zad-detail-board": [640, 1280, 2400],
  "igw-detail-rust": [640, 1280, 2400],
  "hero-zad-feast": [640, 1280, 2400],
};

export function authoredSrcSet(name: string, widths?: number[]): string {
  const list = widths ?? AUTHORED_WIDTHS[name] ?? [640, 1280];
  return list.map((w) => `/assets/authored/${name}-${w}.webp ${w}w`).join(", ");
}

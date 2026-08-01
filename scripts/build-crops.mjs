// Authored derivative assets (DESIGN_REVISIONS §1, §8, §13):
// - the stitch-order motif bitmap sampled from Diana's real It Grows Within
//   Illustrator screenshot (red horse on pixel grid)
// - extreme-detail crops from the high-res DSLR/phone photography, used as
//   full-bleed interstitial bands. Originals untouched.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "public/assets/authored");
await mkdir(OUT, { recursive: true });

// 1) Motif grid: crop the vectorized horse from the screenshot, downsample to a
// 28-wide grid. The renderer thresholds red at runtime.
await sharp(join(ROOT, "3/Art/It Grows Within/Screenshot 2026-06-25 220258.png"))
  .extract({ left: 780, top: 160, width: 490, height: 776 })
  .resize({ width: 28, height: 44, fit: "fill", kernel: "nearest" })
  .png()
  .toFile(join(OUT, "motif-horse.png"));

// Full-source-width bands: intrinsic/2 must clear a 1440px viewport
// (display-caps hero rule), so crops keep the whole width of the original.
const crops = [
  // Zad — jameed hands on red kilim, wide band
  { src: "3/Art/Zad/IMG_5711 - Copy.png", left: 0, top: 500, width: 3000, height: 1150, name: "zad-detail-jameed" },
  // Zad — laser-cut board macro band
  { src: "3/Art/Zad/IMG_4047.JPG", left: 800, top: 1000, width: 3600, height: 1500, name: "zad-detail-board" },
  // It Grows Within — rust lattice texture (statement background)
  { src: "3/Art/It Grows Within/IMG_20250730_115056698.jpg", left: 0, top: 800, width: 3072, height: 1800, name: "igw-detail-rust" },
  // It Grows Within — stitch macro from hoop flat-lay
  { src: "3/Art/It Grows Within/IMG_20250719_234333750.jpg", left: 0, top: 1200, width: 3072, height: 1500, name: "igw-detail-stitch" },
  // Hero still — Wadi Rum communal feast
  { src: "3/Art/Zad/IMG_5871 - Copy.png", left: 0, top: 0, width: 3000, height: 2000, name: "hero-zad-feast" },
];

// 3) Diana's own illustrated mark, trimmed out of her portfolio deck's closing
// page (the deck's dark ground is kept — it is the mark's own background).
// This is the closest thing to a portrait in the delivered material.
await sharp(join(ROOT, "4/Portfolio Pages/Asset 16.png"))
  .extract({ left: 246, top: 128, width: 300, height: 244 })
  .resize({ width: 600, kernel: "lanczos3" })
  .webp({ quality: 90 })
  .toFile(join(OUT, "diana-mark-600.webp"));
console.log("diana-mark");

for (const c of crops) {
  const base = sharp(join(ROOT, c.src), { limitInputPixels: 1e9 }).extract({
    left: c.left, top: c.top, width: c.width, height: c.height,
  });
  for (const w of [640, 1280, 2400]) {
    if (w > c.width) continue;
    await base
      .clone()
      .resize({ width: w })
      .webp({ quality: 84 })
      .toFile(join(OUT, `${c.name}-${w}.webp`));
  }
  console.log(c.name);
}
console.log("done");

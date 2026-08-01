// Asset pipeline: reads Diana's original exports from /1 /2 /3 (read-only),
// writes optimized responsive WebP into public/assets/img/<slug>/ and a
// manifest with intrinsic dimensions into src/data/asset-manifest.json.
// Originals are never modified. Illustrator/raw files are ignored by design.
import { readdir, mkdir, writeFile, stat } from "node:fs/promises";
import { join, relative, extname, basename } from "node:path";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname;
// 4/ holds the second delivery: client logos for the loop, the higher-resolution
// logofolio exports, Diana's own portfolio deck pages, and the training photos.
const SOURCES = ["1", "2", "3", "4"].map((d) => join(ROOT, d));
const OUT_DIR = join(ROOT, "public/assets/img");
const MANIFEST = join(ROOT, "src/data/asset-manifest.json");
const OK_EXT = new Set([".png", ".jpg", ".jpeg"]);
const WIDTHS = [640, 1280, 2000];

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\.(png|jpe?g)$/i, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const files = [];
for (const src of SOURCES) {
  try {
    for await (const f of walk(src)) {
      if (OK_EXT.has(extname(f).toLowerCase()) && !basename(f).startsWith(".")) files.push(f);
    }
  } catch {
    /* source group may not exist */
  }
}

const manifest = {};
let done = 0;
const CONCURRENCY = 6;
const queue = [...files];

async function worker() {
  for (;;) {
    const file = queue.shift();
    if (!file) return;
    const rel = relative(ROOT, file);
    const parts = rel.split("/");
    const dirSlug = slugify(parts.slice(0, -1).join("-"));
    const fileSlug = slugify(parts[parts.length - 1]);
    const key = `${dirSlug}/${fileSlug}`;
    const outDir = join(OUT_DIR, dirSlug);
    await mkdir(outDir, { recursive: true });

    const img = sharp(file, { limitInputPixels: 1e9 });
    const meta = await img.metadata();
    const { size } = await stat(file);
    const variants = [];
    for (const w of WIDTHS) {
      if (meta.width && meta.width < w && variants.length > 0) break;
      const width = Math.min(w, meta.width ?? w);
      const out = join(outDir, `${fileSlug}-${width}.webp`);
      await sharp(file, { limitInputPixels: 1e9 })
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(out);
      variants.push({ width, src: `/assets/img/${dirSlug}/${fileSlug}-${width}.webp` });
    }
    manifest[key] = {
      original: rel,
      originalBytes: size,
      width: meta.width,
      height: meta.height,
      variants,
    };
    done += 1;
    if (done % 25 === 0) console.log(`${done}/${files.length}`);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
await mkdir(join(ROOT, "src/data"), { recursive: true });
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`Done: ${done} images → ${OUT_DIR}; manifest: ${Object.keys(manifest).length} entries`);

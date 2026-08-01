/**
 * Paper stock generator. `node scripts/build-paper.mjs`
 *
 * Writes two seamless greyscale tiles to public/assets/paper/. They are the
 * whole texture system — every surface on the site is these two files at
 * different scales, opacities and blend modes (globals.css "paper stock").
 *
 * WHY GENERATED, NOT A PHOTOGRAPH OF PAPER
 * A scanned sheet carries its own lighting, its own dirt and its own edges, and
 * it does not tile. These are built from the thing that actually makes uncoated
 * stock look the way it does: cellulose fibres, laid down in a mat, plus the
 * tooth of the surface on top of them.
 *
 *   1. fibres — a few thousand slightly-curved strands drawn additively onto a
 *      float buffer with wrap-around coordinates. Wrapping is what makes the
 *      tile seamless: a strand leaving the right edge continues at the left, so
 *      there is no border to match and no mirroring artefact. Strand direction
 *      is drawn from a weak bias rather than a uniform distribution, because
 *      machine-made paper has a grain direction.
 *   2. formation — low-frequency periodic value noise: the cloudiness you see
 *      holding a sheet up to the light, where the pulp settled thicker.
 *   3. tooth — fine per-pixel speckle, the only isotropic layer. On its own
 *      this is "digital noise"; under the fibres it is the surface.
 *
 * The two tiles have DIFFERENT PERIODS on purpose. Overlaid, 1024 and 1536
 * repeat together only every 3072px — wider than any display we care about —
 * so the eye never finds the lattice. One tile alone always shows its grid.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = "public/assets/paper";
await mkdir(OUT, { recursive: true });

/* ---------------------------------------------------------------- rng ---- */

/** Deterministic: the same two tiles every build, so the design is stable. */
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------- noise ---- */

/**
 * Value noise on a torus. `period` is in lattice cells across the whole tile,
 * so the field wraps exactly — the seamlessness is structural, not blurred in.
 */
function periodicNoise(rand, period) {
  const g = new Float32Array(period * period);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  const smooth = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * period;
    const y = v * period;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const i0 = ((x0 % period) + period) % period;
    const j0 = ((y0 % period) + period) % period;
    const i1 = (i0 + 1) % period;
    const j1 = (j0 + 1) % period;
    const a = g[j0 * period + i0];
    const b = g[j0 * period + i1];
    const c = g[j1 * period + i0];
    const d = g[j1 * period + i1];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}

/* ------------------------------------------------------------- fibres ---- */

/**
 * One strand: a short walk with a slowly turning heading, deposited with a
 * soft 3px cross-section so it reads as a fibre rather than a hairline. Every
 * write wraps, which is where the tile's seamlessness comes from.
 */
function drawFibre(buf, N, rand, { length, curl, weight, bias, biasStrength }) {
  let x = rand() * N;
  let y = rand() * N;
  // Grain direction: mostly along `bias`, but never uniformly so.
  let heading =
    bias + (rand() - 0.5) * Math.PI * 2 * (1 - biasStrength) + (rand() - 0.5) * 0.6;
  const steps = Math.round(length);
  for (let s = 0; s < steps; s++) {
    heading += (rand() - 0.5) * curl;
    x += Math.cos(heading);
    y += Math.sin(heading);
    // Taper: a fibre is thinner where it ends, which stops the mat reading as
    // a pile of equal-weight dashes.
    const taper = Math.sin((s / steps) * Math.PI) ** 0.5;
    const w = weight * taper;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        // Bilinear-ish deposit with a 1px soft skirt.
        const wx = Math.max(0, 1.35 - Math.abs(dx - fx));
        const wy = Math.max(0, 1.35 - Math.abs(dy - fy));
        if (wx <= 0 || wy <= 0) continue;
        const px = (((ix + dx) % N) + N) % N;
        const py = (((iy + dy) % N) + N) % N;
        buf[py * N + px] += w * wx * wy;
      }
    }
  }
}

/* --------------------------------------------------------------- tile ---- */

function buildTile({ size: N, seed, fibres, fibreLength, fibreWeight, curl, toothAmp, formationPeriod, formationAmp, contrast }) {
  const rand = mulberry32(seed);
  const field = new Float32Array(N * N);

  // 1 · the fibre mat, in two passes with perpendicular grain so the sheet has
  //     a weave rather than a comb.
  for (let i = 0; i < fibres; i++) {
    const alongGrain = i % 3 !== 0;
    drawFibre(field, N, rand, {
      length: fibreLength * (0.45 + rand() * 1.3),
      curl,
      weight: fibreWeight * (0.5 + rand()),
      bias: alongGrain ? 0.16 : Math.PI / 2 + 0.1,
      biasStrength: alongGrain ? 0.72 : 0.55,
    });
  }

  // 2 · formation — where the pulp settled thick and thin.
  const coarse = periodicNoise(rand, formationPeriod);
  const mid = periodicNoise(rand, formationPeriod * 3);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = x / N;
      const v = y / N;
      field[y * N + x] += formationAmp * (coarse(u, v) * 0.68 + mid(u, v) * 0.32 - 0.5);
    }
  }

  // 3 · tooth. Last, and small: it is the surface, not the material.
  for (let i = 0; i < field.length; i++) field[i] += (rand() - 0.5) * toothAmp;

  // Normalise to a tight band around mid-grey. The texture is used at single-
  // digit opacity, so its own contrast has to stay low or it reads as dirt
  // the moment the opacity is raised.
  let mean = 0;
  for (let i = 0; i < field.length; i++) mean += field[i];
  mean /= field.length;
  let sd = 0;
  for (let i = 0; i < field.length; i++) sd += (field[i] - mean) ** 2;
  sd = Math.sqrt(sd / field.length) || 1;

  const out = Buffer.allocUnsafe(N * N);
  for (let i = 0; i < field.length; i++) {
    // ±contrast sigma mapped around 128; clamped, so the rare heavy fibre
    // crossing flattens instead of punching a black speck through the page.
    const z = (field[i] - mean) / sd;
    out[i] = Math.max(0, Math.min(255, Math.round(128 + z * contrast)));
  }
  return { data: out, N };
}

/* -------------------------------------------------------------- write ---- */

const TILES = [
  {
    name: "fiber-a",
    // The base sheet: long fibres, visible formation. Carries the character.
    size: 900,
    seed: 0x5eed01,
    fibres: 4200,
    fibreLength: 58,
    fibreWeight: 0.09,
    curl: 0.14,
    // Tooth is the single most expensive thing in the file: it is by
    // definition incompressible. Kept low here and carried by tile B.
    toothAmp: 0.05,
    formationPeriod: 4,
    formationAmp: 0.5,
    contrast: 30,
  },
  {
    name: "fiber-b",
    // The breaker: a different period, shorter fibres, more tooth. Alone it is
    // nearly featureless; its whole job is to stop tile A from repeating.
    size: 1150,
    seed: 0x5eed02,
    fibres: 6400,
    fibreLength: 30,
    fibreWeight: 0.06,
    curl: 0.26,
    toothAmp: 0.085,
    formationPeriod: 6,
    formationAmp: 0.3,
    contrast: 22,
  },
];

for (const t of TILES) {
  const { data, N } = buildTile(t);
  const file = `${OUT}/${t.name}.webp`;
  const info = await sharp(data, { raw: { width: N, height: N, channels: 1 } })
    // Lossy is fine and deliberate: this is composited at 3–9% opacity, where
    // a q75 artefact is orders of magnitude below the visible threshold, and
    // lossless noise would be a megabyte per tile.
    .webp({ quality: 58, effort: 6 })
    .toFile(file);
  console.log(`${file}  ${N}×${N}  ${(info.size / 1024).toFixed(1)} KB`);
}

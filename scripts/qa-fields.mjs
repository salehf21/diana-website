/**
 * QA harness for the two GPU fields (docs/GPU_FIELDS.md §6).
 *
 *   node scripts/qa-fields.mjs
 *
 * It does not check that the code exists — it drives a real browser and
 * measures pixels:
 *   · deformation      mean |Δ| between the idle field and the field under a drag
 *   · pointer accuracy centroid of the changed pixels vs. the actual cursor
 *   · settling         Δ decaying toward zero after the pointer stops
 *   · motion           Δ between two frames of the flock with no input at all
 *   · clickability     elementFromPoint over every interactive target
 *   · contexts         canvas count after repeated route navigation
 * Screenshots land in docs/qa-screens/fields/.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const BASE = "http://localhost:4631";
const OUT = "docs/qa-screens/fields";
await mkdir(OUT, { recursive: true });

const ALL_VIEWPORTS = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1024", width: 1024, height: 768 },
  { tag: "390", width: 390, height: 844 },
];
// FIELD_VIEWPORTS=1440 node scripts/qa-fields.mjs — narrow a re-run.
const wanted = (process.env.FIELD_VIEWPORTS ?? "").split(",").filter(Boolean);
const VIEWPORTS = wanted.length
  ? ALL_VIEWPORTS.filter((v) => wanted.includes(v.tag))
  : ALL_VIEWPORTS;
const SKIP_REDUCED = process.env.FIELD_SKIP_REDUCED === "1";

const log = [];
const say = (line) => {
  log.push(line);
  console.log(line);
};

/**
 * Compare two frames.
 *
 * `mean` alone is useless here: both fields carry per-frame analogue grain at
 * ±2/255, which floors every comparison at ~0.8 whatever else happens. The
 * metric that matters is `changed` — the percentage of pixels that moved by
 * more than the grain can account for — plus the centroid of those pixels,
 * which is what proves the liquid sits under the cursor.
 */
const GRAIN_FLOOR = 30;
/** Only the freshest, strongest deformation — used to locate the pointer. */
const CORE_FLOOR = 70;

async function compare(a, b) {
  const [ra, rb] = await Promise.all([
    sharp(a).raw().toBuffer({ resolveWithObject: true }),
    sharp(b).raw().toBuffer({ resolveWithObject: true }),
  ]);
  if (ra.data.length !== rb.data.length) return { mean: NaN, changed: NaN, cx: NaN, cy: NaN };
  const { width, channels } = ra.info;
  let sum = 0;
  let hits = 0;
  let wsum = 0;
  let wx = 0;
  let wy = 0;
  let csum = 0;
  let cxs = 0;
  let cys = 0;
  for (let i = 0; i < ra.data.length; i += channels) {
    const d =
      (Math.abs(ra.data[i] - rb.data[i]) +
        Math.abs(ra.data[i + 1] - rb.data[i + 1]) +
        Math.abs(ra.data[i + 2] - rb.data[i + 2])) /
      3;
    sum += d;
    if (d > GRAIN_FLOOR) {
      const px = (i / channels) % width;
      const py = Math.floor(i / channels / width);
      hits++;
      wsum += d;
      wx += px * d;
      wy += py * d;
      if (d > CORE_FLOOR) {
        csum += d;
        cxs += px * d;
        cys += py * d;
      }
    }
  }
  const count = ra.data.length / channels;
  return {
    mean: sum / count,
    changed: (100 * hits) / count,
    cx: wsum ? wx / wsum : NaN,
    cy: wsum ? wy / wsum : NaN,
    // Centroid of the core only. The broad centroid drifts toward whatever
    // residue is still decaying elsewhere in the frame; the core is where the
    // needle actually is.
    coreX: csum ? cxs / csum : NaN,
    coreY: csum ? cys / csum : NaN,
  };
}

const fmt = (d) => `Δ=${d.mean.toFixed(2)} changed=${d.changed.toFixed(2)}%`;

async function boxOf(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, selector);
}

/** Scroll a section fully into view and settle Lenis + the intro tween. */
async function settleOn(page, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    el?.scrollIntoView({ block: "center", behavior: "instant" });
  }, selector);
  await page.waitForTimeout(2600);
}

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    // Keep the GPU work inside the browser process. Out-of-process SwiftShader
    // survives browser.close() when the page has been rendering WebGL
    // continuously, and the orphan then spins at several hundred percent CPU
    // until it is killed by hand. It took the whole machine down twice.
    "--in-process-gpu",
  ],
});

// Any throw past this point must still close the browser, for the same reason.
process.on("exit", () => void browser.close().catch(() => undefined));

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));

  /* ---------------------------------------------------- 1 · stitch fluid -- */

  await page.goto(`${BASE}/`);
  await page.waitForTimeout(3200);
  await settleOn(page, 'section[aria-label="Statement"]');

  const stmt = await boxOf(page, 'section[aria-label="Statement"]');
  const clip = stmt
    ? {
        x: Math.max(0, Math.round(stmt.x)),
        y: Math.max(0, Math.round(stmt.y)),
        width: Math.min(vp.width, Math.round(stmt.width)),
        height: Math.min(vp.height - Math.max(0, Math.round(stmt.y)), Math.round(stmt.height)),
      }
    : null;

  const gl = await page.evaluate(() => {
    const canvas = document.querySelector('section[aria-label="Statement"] canvas');
    if (!canvas) return { present: false };
    return {
      present: true,
      webgl: Boolean(canvas.getContext("webgl2")) || canvas.width > 0,
      w: canvas.width,
      h: canvas.height,
      pointerEvents: getComputedStyle(canvas).pointerEvents,
    };
  });
  say(`[${vp.tag}] fluid canvas ${JSON.stringify(gl)}`);

  const shot = async (name) => {
    const buf = await page.screenshot(clip ? { clip } : {});
    await writeFile(`${OUT}/${vp.tag}-${name}.png`, buf);
    return buf;
  };

  const idle = await shot("fluid-0-idle");

  // A slow arc, then a fast flick — the two responses the brief separates.
  const cx = (clip?.x ?? 0) + (clip?.width ?? vp.width) / 2;
  const cy = (clip?.y ?? 0) + (clip?.height ?? vp.height) / 2;
  const r = Math.min(clip?.width ?? 400, clip?.height ?? 300) * 0.3;

  await page.mouse.move(cx - r * 1.4, cy);
  await page.waitForTimeout(120);
  const during = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 1.5;
    await page.mouse.move(cx - r * 1.4 + (r * 2.8 * i) / 24, cy + Math.sin(a) * r * 0.55);
    await page.waitForTimeout(28);
    if (i === 8 || i === 16 || i === 24) during.push(await shot(`fluid-1-drag-${i}`));
  }

  const dragDelta = await compare(idle, during[during.length - 1]);
  say(
    `[${vp.tag}] fluid drag ${fmt(dragDelta)} centroid=(${dragDelta.cx.toFixed(0)},${dragDelta.cy.toFixed(0)})`,
  );

  // Pointer accuracy, measured differentially.
  //
  // A single probe cannot prove much here: the readability veil is a static
  // radial gradient, so it amplifies contrast away from the section centre and
  // pulls any measured centroid outward. Probing at TWO points and comparing
  // the two centroids cancels every static bias — veil, vignette, type — and
  // leaves only the question that matters: when the cursor moves by (dx, dy),
  // does the liquid move by (dx, dy)?
  // Measure the canvas alone. The readability veil is a static radial gradient
  // centred on the section, so it amplifies contrast away from the centre and
  // drags any measured centroid outward — in opposite directions at the two
  // probe points, which is worth ~110px of phantom error. Hiding the veil and
  // the type for the duration of the measurement removes the confound; it is
  // restored immediately afterwards.
  await page.addStyleTag({
    content: `.veil-statement, section[aria-label="Statement"] > div.relative { opacity: 0 !important; }`,
  });
  const probeR = Math.max(24, Math.min(42, (clip?.width ?? 400) * 0.05));
  let from = { x: cx + r, y: cy + r };

  async function probeAt(fx, fy, tag) {
    for (let i = 1; i <= 12; i++) {
      await page.mouse.move(from.x + (fx - from.x) * (i / 12), from.y + (fy - from.y) * (i / 12));
      await page.waitForTimeout(20);
    }
    // Let the transit stroke decay below the grain floor before measuring.
    await page.waitForTimeout(6000);
    const before = await shot(`fluid-2-rest-${tag}`);
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      await page.mouse.move(fx + Math.cos(a) * probeR, fy + Math.sin(a) * probeR);
      await page.waitForTimeout(22);
    }
    const after = await shot(`fluid-3-probe-${tag}`);
    from = { x: fx + probeR, y: fy };
    return { d: await compare(before, after), fx, fy };
  }

  const pa = await probeAt(
    (clip?.x ?? 0) + (clip?.width ?? vp.width) * 0.28,
    (clip?.y ?? 0) + (clip?.height ?? vp.height) * 0.3,
    "a",
  );
  const pb = await probeAt(
    (clip?.x ?? 0) + (clip?.width ?? vp.width) * 0.68,
    (clip?.y ?? 0) + (clip?.height ?? vp.height) * 0.68,
    "b",
  );
  const offX = pb.d.coreX - pa.d.coreX - (pb.fx - pa.fx);
  const offY = pb.d.coreY - pa.d.coreY - (pb.fy - pa.fy);
  const probe = await shot("fluid-3-probe");
  const probeDelta = pb.d;
  await page.addStyleTag({
    content: `.veil-statement, section[aria-label="Statement"] > div.relative { opacity: 1 !important; }`,
  });
  say(
    `[${vp.tag}] pointer tracking error dx=${offX.toFixed(0)}px dy=${offY.toFixed(0)}px ` +
      `(cursor moved ${(pb.fx - pa.fx).toFixed(0)},${(pb.fy - pa.fy).toFixed(0)}; ` +
      `liquid moved ${(pb.d.coreX - pa.d.coreX).toFixed(0)},${(pb.d.coreY - pa.d.coreY).toFixed(0)})`,
  );

  // Settling: successive frames after the pointer stops must converge.
  await page.waitForTimeout(400);
  const s1 = await shot("fluid-4-settle-a");
  await page.waitForTimeout(1200);
  const s2 = await shot("fluid-4-settle-b");
  await page.waitForTimeout(2600);
  const s3 = await shot("fluid-4-settle-c");
  const d12 = await compare(s1, s2);
  const d23 = await compare(s2, s3);
  say(
    `[${vp.tag}] settle 0.4→1.6s ${fmt(d12)} · 1.6→4.2s ${fmt(d23)}`,
  );

  // Clickability: what is actually on top at the statement's own links?
  const hits = await page.evaluate(() => {
    const out = [];
    for (const a of document.querySelectorAll("main a")) {
      const rect = a.getBoundingClientRect();
      if (rect.width < 4) continue;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      const r2 = a.getBoundingClientRect();
      const top = document.elementFromPoint(r2.x + r2.width / 2, r2.y + r2.height / 2);
      out.push({
        href: a.getAttribute("href"),
        ok: Boolean(top && (a === top || a.contains(top) || top.contains(a))),
        top: top?.tagName ?? "none",
      });
    }
    return out;
  });
  const blocked = hits.filter((h) => !h.ok);
  say(`[${vp.tag}] home links hit-tested=${hits.length} blocked=${blocked.length}`);
  if (blocked.length) say(`         ${JSON.stringify(blocked.slice(0, 3))}`);

  /* ---------------------------------------------------- 2 · scanline flock */

  await page.goto(`${BASE}/contact`);
  await page.waitForTimeout(3600);
  const flockA = await page.screenshot();
  await writeFile(`${OUT}/${vp.tag}-flock-0.png`, flockA);
  await page.waitForTimeout(1400);
  const flockB = await page.screenshot();
  await writeFile(`${OUT}/${vp.tag}-flock-1.png`, flockB);
  const flockMotion = await compare(flockA, flockB);
  say(`[${vp.tag}] flock idle motion ${fmt(flockMotion)}`);

  await page.mouse.move(vp.width * 0.7, vp.height * 0.45);
  for (let i = 0; i < 14; i++) {
    await page.mouse.move(vp.width * (0.7 - i * 0.02), vp.height * (0.45 + i * 0.01));
    await page.waitForTimeout(26);
  }
  const flockC = await page.screenshot();
  await writeFile(`${OUT}/${vp.tag}-flock-2-pointer.png`, flockC);

  const contactHits = await page.evaluate(() => {
    const out = [];
    for (const a of document.querySelectorAll("main a")) {
      const rect = a.getBoundingClientRect();
      if (rect.width < 4) continue;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      const r2 = a.getBoundingClientRect();
      const top = document.elementFromPoint(r2.x + r2.width / 2, r2.y + r2.height / 2);
      out.push({
        href: a.getAttribute("href"),
        ok: Boolean(top && (a === top || a.contains(top) || top.contains(a))),
        top: top?.tagName ?? "none",
      });
    }
    return out;
  });
  const contactBlocked = contactHits.filter((h) => !h.ok);
  say(
    `[${vp.tag}] contact links hit-tested=${contactHits.length} blocked=${contactBlocked.length}`,
  );
  if (contactBlocked.length) say(`         ${JSON.stringify(contactBlocked.slice(0, 3))}`);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  /* ---------------------------------------- 3 · resize + route navigation - */

  await page.setViewportSize({ width: Math.round(vp.width * 0.72), height: vp.height });
  await page.waitForTimeout(1400);
  await writeFile(`${OUT}/${vp.tag}-flock-3-resized.png`, await page.screenshot());
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.waitForTimeout(900);

  for (let i = 0; i < 3; i++) {
    await page.goto(`${BASE}/about`);
    await page.waitForTimeout(900);
    await page.goto(`${BASE}/contact`);
    await page.waitForTimeout(1400);
  }
  // Total canvases includes the route-transition wipe overlay, which is a
  // 2D canvas owned by the transition system; only the ones inside <main>
  // with a live WebGL2 context belong to a field.
  const canvases = await page.evaluate(() => {
    const all = [...document.querySelectorAll("canvas")];
    const inMain = all.filter((c) => c.closest("main"));
    const gl2 = inMain.filter((c) => {
      try {
        return Boolean(c.getContext("webgl2"));
      } catch {
        return false;
      }
    });
    return { all: all.length, inMain: inMain.length, gl2: gl2.length };
  });
  say(
    `[${vp.tag}] after 3 round trips: canvases=${JSON.stringify(canvases)} overflow=${overflow} errors=${errors.length}`,
  );
  if (errors.length) say(`         ${errors.slice(0, 2).join(" | ").slice(0, 220)}`);

  await ctx.close();
}

/* ------------------------------------------------------- 4 · reduced motion */

if (!SKIP_REDUCED) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${BASE}/`);
  await page.waitForTimeout(2600);
  await settleOn(page, 'section[aria-label="Statement"]');
  const a = await page.screenshot();
  await writeFile(`${OUT}/reduced-fluid-0.png`, a);
  await page.mouse.move(700, 450);
  await page.mouse.move(900, 500);
  await page.waitForTimeout(900);
  const b = await page.screenshot();
  await writeFile(`${OUT}/reduced-fluid-1.png`, b);
  const still = await compare(a, b);

  await page.goto(`${BASE}/contact`);
  await page.waitForTimeout(2400);
  const c = await page.screenshot();
  await writeFile(`${OUT}/reduced-flock-0.png`, c);
  await page.waitForTimeout(1400);
  const d = await page.screenshot();
  await writeFile(`${OUT}/reduced-flock-1.png`, d);
  const stillFlock = await compare(c, d);

  say(
    `[reduced] fluid ${fmt(still)} · flock ${fmt(stillFlock)} · errors=${errors.length}`,
  );
  await ctx.close();
}

await browser.close();
await writeFile(`${OUT}/report.txt`, log.join("\n") + "\n");
console.log("\nwritten to", OUT);

/**
 * Reference capture. `node scripts/qa-reference.mjs <url> <outdir> [frames]`
 *
 * Walks an external page in fine steps and, at each step, screenshots it AND
 * measures the elements that are actually moving — position, size, transform,
 * opacity — so a scroll-driven scene can be reconstructed from numbers rather
 * than from an impression of it. Also anchors to a fragment first, so a named
 * scene can be studied without walking the whole document.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const URL_ = process.argv[2];
const OUT = process.argv[3];
const FRAMES = Number(process.argv[4] ?? 12);
const WIDTH = Number(process.argv[5] ?? 1440);
const HEIGHT = Number(process.argv[6] ?? 900);
await mkdir(OUT, { recursive: true });

/** Everything on screen with a transform, plus every media box. */
const PROBE = () => {
  const rows = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) continue;
    if (r.bottom < -400 || r.top > innerHeight + 400) continue;
    const cs = getComputedStyle(el);
    const moved = cs.transform !== "none" && cs.transform !== "matrix(1, 0, 0, 1, 0, 0)";
    const media = /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName);
    if (!moved && !media) continue;
    rows.push({
      tag: el.tagName,
      cls: String(el.className || "").slice(0, 46),
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      h: Math.round(r.height),
      ratio: +(r.width / r.height).toFixed(3),
      transform: moved ? cs.transform : "",
      opacity: cs.opacity,
      radius: cs.borderRadius,
      fit: cs.objectFit,
      pos: cs.objectPosition,
    });
  }
  return {
    scrollY: Math.round(scrollY),
    docHeight: document.documentElement.scrollHeight,
    // Anything pinned right now: fixed, or sticky and stuck.
    pinned: [...document.querySelectorAll("body *")]
      .filter((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (
          (cs.position === "fixed" || cs.position === "sticky") &&
          r.height > innerHeight * 0.5 &&
          r.width > innerWidth * 0.5
        );
      })
      .map((el) => `${el.tagName}.${String(el.className || "").slice(0, 40)}`),
    rows: rows.slice(0, 60),
  };
};

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--enable-unsafe-swiftshader",
    "--in-process-gpu",
    "--disable-renderer-backgrounding",
    "--disable-background-timer-throttling",
  ],
});
process.on("exit", () => void browser.close().catch(() => undefined));

const ctx = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
});
const page = await ctx.newPage();
await page.goto(URL_, { waitUntil: "load", timeout: 180_000 });
await page.waitForTimeout(7000);

// Where the fragment actually landed — the window we want to study.
const anchor = await page.evaluate(() => Math.round(window.scrollY));
const doc = await page.evaluate(() => document.documentElement.scrollHeight);
// Study one and a half viewports either side of the anchor: enough to catch a
// pinned scene entering and releasing.
const from = Math.max(0, anchor - HEIGHT);
const to = Math.min(doc - HEIGHT, anchor + HEIGHT * 4);

const log = [];
for (let i = 0; i < FRAMES; i++) {
  const y = Math.round(from + ((to - from) * i) / Math.max(1, FRAMES - 1));
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await page.waitForTimeout(1400);
  const probe = await page.evaluate(PROBE);
  log.push(probe);
  await writeFile(`${OUT}/${String(i).padStart(2, "0")}.png`, await page.screenshot());
}

await writeFile(`${OUT}/probe.json`, JSON.stringify({ anchor, from, to, doc, log }, null, 1));
await browser.close();
console.log(`captured ${FRAMES} frames, scrollY ${from}→${to} of ${doc} →`, OUT);

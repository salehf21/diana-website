/**
 * Project-rail QA. `node scripts/qa-rail.mjs [baseURL] [route]`
 *
 * Walks the pinned scene at fixed fractions of its own scroll distance and, at
 * each stop, screenshots it and records every card's box. The scene's whole
 * claim — cards arrive bottom-right, travel left, rise as they go, and the last
 * one is fully present before the pin lets go — is a claim about numbers over
 * time, so it is checked as one.
 *
 * Writes docs/qa-screens/rail/<route>-<viewport>-<NN>.png plus a report.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://localhost:4631";
const ROUTE = process.argv[3] ?? "/design";
const OUT = "docs/qa-screens/rail";
await mkdir(OUT, { recursive: true });

const VIEWPORTS = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1280", width: 1280, height: 800 },
  { tag: "768", width: 768, height: 1024 },
  { tag: "390", width: 390, height: 844 },
];

const STOPS = [0, 0.15, 0.35, 0.5, 0.7, 0.88, 1];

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

const log = [];
const say = (l) => {
  log.push(l);
  console.log(l);
};

let problems = 0;

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE + ROUTE, { waitUntil: "load" });
  await page
    .waitForFunction(() => document.querySelectorAll("[data-loader-text]").length === 0, {
      timeout: 25_000,
    })
    .catch(() => undefined);
  await page.waitForTimeout(2500);

  const geom = await page.evaluate(() => {
    const section = document.querySelector("section[aria-label*='selected work']");
    if (!section) return null;
    const spacer = section.closest(".pin-spacer");
    return {
      pinned: Boolean(spacer),
      start: (spacer ?? section).offsetTop,
      travel: spacer ? spacer.offsetHeight - window.innerHeight : 0,
    };
  });

  if (!geom) {
    say(`[${vp.tag}] ${ROUTE} — NO GALLERY SECTION`);
    problems++;
    await ctx.close();
    continue;
  }

  say(`[${vp.tag}] pinned=${geom.pinned} start=${geom.start} travel=${geom.travel}`);

  const frames = [];
  for (let i = 0; i < STOPS.length; i++) {
    const y = geom.pinned
      ? geom.start + Math.max(0, geom.travel * STOPS[i] - 2)
      : Math.round((geom.start + 200) * STOPS[i]);
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
    await page.waitForTimeout(900);
    const shot = await page.evaluate(() => {
      const section = document.querySelector("section[aria-label*='selected work']");
      const cards = [...section.querySelectorAll("a[href]")].map((el) => {
        const r = el.getBoundingClientRect();
        const fig = el.querySelector("figure");
        const f = fig?.getBoundingClientRect();
        return {
          x: Math.round(r.left),
          y: Math.round(r.top),
          w: Math.round(f?.width ?? r.width),
          h: Math.round(f?.height ?? r.height),
        };
      });
      const rail = section.querySelector("[data-rail]");
      const rr = rail?.getBoundingClientRect();
      return {
        railX: rr ? Math.round(rr.left) : null,
        railY: rr ? Math.round(rr.top) : null,
        cards,
        onScreen: cards.filter((c) => c.x + c.w > 0 && c.x < window.innerWidth).length,
      };
    });
    frames.push(shot);
    await writeFile(
      `${OUT}/${ROUTE.replace(/\//g, "") || "home"}-${vp.tag}-${String(i).padStart(2, "0")}.png`,
      await page.screenshot(),
    );
  }

  // One size, everywhere.
  const sizes = new Set(frames.flatMap((f) => f.cards.map((c) => `${c.w}x${c.h}`)));
  const ratios = [...sizes].map((s) => {
    const [w, h] = s.split("x").map(Number);
    return +(w / h).toFixed(3);
  });
  const oneSize = sizes.size === 1;
  const isPortrait45 = ratios.every((r) => Math.abs(r - 0.8) < 0.02);

  const flags = [];
  if (!oneSize) flags.push(`SIZES=${[...sizes].join(",")}`);
  if (!isPortrait45) flags.push(`RATIO=${ratios.join(",")}`);
  if (errors.length) flags.push(`ERRORS=${errors.length}`);

  if (geom.pinned) {
    const first = frames[1];
    const last = frames[frames.length - 1];
    const dx = (first.railX ?? 0) - (last.railX ?? 0);
    const dy = (first.railY ?? 0) - (last.railY ?? 0);
    if (dx <= 0) flags.push("NO-LEFTWARD-TRAVEL");
    if (dy <= 0) flags.push("NO-RISE");
    if (dy > 0 && dx / dy < 1.2) flags.push(`NOT-HORIZONTAL-DOMINANT dx/dy=${(dx / dy).toFixed(2)}`);
    // The last card must be fully inside the frame at the end of the scene.
    const tail = last.cards[last.cards.length - 1];
    if (tail && (tail.x < -1 || tail.x + tail.w > vp.width + 1)) {
      flags.push(`LAST-CARD-CLIPPED x=${tail.x} w=${tail.w}`);
    }
    say(
      `        travel dx=${dx} dy=${dy} ratio=${dy ? (dx / dy).toFixed(2) : "∞"} ` +
        `card=${[...sizes][0]} onScreen=${frames.map((f) => f.onScreen).join("/")}`,
    );
  } else {
    say(`        (not pinned at this width — swipe mode) card=${[...sizes][0]}`);
  }

  if (flags.length) {
    problems++;
    say(`        ⚠ ${flags.join("  ")}`);
    if (errors.length) say(`        error: ${errors[0].slice(0, 150)}`);
  } else {
    say("        ok");
  }

  await ctx.close();
}

await browser.close();
await writeFile(`${OUT}/report-${ROUTE.replace(/\//g, "") || "home"}.txt`, log.join("\n") + "\n");
say(`\n${problems === 0 ? "no problems" : problems + " viewport(s) flagged"} — ${OUT}`);
process.exitCode = problems === 0 ? 0 : 1;

/**
 * Editorial QA. `node scripts/qa-editorial.mjs [baseURL]`
 *
 * "It still looks AI-generated" is a real complaint with measurable causes.
 * This harness measures them instead of judging them by eye, so the claim that
 * the page was recomposed can be checked rather than asserted.
 *
 * What it counts, per route per viewport:
 *
 *   typeRungs      distinct rendered font sizes ≥14px actually used. A
 *                  generated page collapses onto two or three; an edited one
 *                  spreads across the ladder.
 *   bandSpread     distinct top/bottom paddings across the page's sections.
 *                  Identical padding everywhere is the single loudest tell.
 *   centredBlocks  text blocks that are centred AND horizontally auto-margined
 *                  — the "centred heading over a centred paragraph" pattern.
 *   cardGrids      grids of ≥3 equal columns whose cells each hold an image:
 *                  the three-card grid, by its computed signature.
 *   crossings      elements with a negative block margin large enough to pull
 *                  them across the section above. The device that makes a page
 *                  read as one canvas rather than a stack.
 *   mediaSpread    coefficient of variation of image widths. Equal-sized
 *                  images in a row is on the client's reject list.
 *   overflow       horizontal overflow in px. Bleeds are the main risk.
 *   clipped        elements whose own text overflows their box.
 *   paper          the global sheet's presence and computed opacity.
 *
 * Nothing here has a pass/fail threshold baked in except overflow and clipping,
 * which are bugs. The rest is reported so a human can see the shape change.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://localhost:4631";
const OUT = "docs/qa-screens/editorial";
await mkdir(OUT, { recursive: true });

const VIEWPORTS = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1280", width: 1280, height: 800 },
  { tag: "390", width: 390, height: 844 },
];

const PAGES = [
  { name: "home", path: "/" },
  { name: "design", path: "/design" },
  { name: "art", path: "/art" },
  { name: "about", path: "/about" },
  { name: "contact", path: "/contact" },
  { name: "metafour", path: "/art/metafour" },
  { name: "kitco", path: "/design/kitco-kettle-cooked" },
];

const MEASURE = () => {
  const px = (v) => Math.round(parseFloat(v) || 0);
  const sizes = new Set();
  const bands = new Set();
  let centredBlocks = 0;
  let cardGrids = 0;
  let crossings = 0;
  const mediaWidths = [];
  const clipped = [];

  for (const el of document.querySelectorAll("main *, footer *, header *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const rect = el.getBoundingClientRect();

    // Type rungs — leaf text only, so a wrapper does not count its child's size.
    const hasOwnText = [...el.childNodes].some(
      (n) => n.nodeType === 3 && n.textContent.trim().length > 1,
    );
    if (hasOwnText) {
      const s = px(cs.fontSize);
      if (s >= 14) sizes.add(s);
      // Clipped text: content wider than its own box.
      if (
        !el.closest(".sr-only") &&
        !el.hasAttribute("data-split-sr") &&
        !el.closest("[data-split-sr]") &&
        cs.overflow !== "visible" &&
        el.getClientRects().length &&
        el.scrollWidth > el.clientWidth + 2
      ) {
        clipped.push(`${el.tagName}: ${el.textContent.trim().slice(0, 40)}`);
      }
    }

    // Centred block: centred text in a column that is auto-margined and
    // narrower than its parent. A centred caption under a figure is fine and
    // is excluded by the width test.
    if (
      cs.textAlign === "center" &&
      cs.marginLeft === cs.marginRight &&
      px(cs.marginLeft) > 8 &&
      rect.width > 260 &&
      hasOwnText
    ) {
      centredBlocks++;
    }

    /*
     * Three-card grid, by its rendered signature: three or more media-bearing
     * children that all come out the same width.
     *
     * Measuring `grid-template-columns` instead was the obvious approach and
     * it was wrong — a twelve-column editorial grid has twelve equal *tracks*
     * by definition, so a field of six pieces spanning 5, 3, 2, 4, 3 and 3
     * columns registered as a card grid. What makes a card grid a card grid is
     * that the things in it are the same size, not that the scaffold is even.
     */
    if (cs.display === "grid") {
      const cells = [...el.children]
        .filter((c) => c.querySelector("img,video,canvas"))
        .map((c) => Math.round(c.getBoundingClientRect().width))
        .filter((w) => w > 40);
      if (cells.length >= 3) {
        const widest = Math.max(...cells);
        const narrowest = Math.min(...cells);
        // Within 4% counts as "the same width" — cards rarely differ at all,
        // and a composed field differs by much more than a rounding error.
        if (widest > 0 && (widest - narrowest) / widest < 0.04) cardGrids++;
      }
    }

    // Boundary crossing: a real negative pull, not a 1px nudge.
    const mt = px(cs.marginTop);
    if (mt <= -24 && rect.height > 40) crossings++;

    if (/^(IMG|VIDEO)$/.test(el.tagName) && rect.width > 60) mediaWidths.push(Math.round(rect.width));
  }

  // Section rhythm.
  for (const el of document.querySelectorAll("main > section, main > *[data-bg], footer")) {
    const cs = getComputedStyle(el);
    bands.add(`${px(cs.paddingTop)}/${px(cs.paddingBottom)}`);
  }

  const mean = mediaWidths.reduce((a, b) => a + b, 0) / (mediaWidths.length || 1);
  const sd = Math.sqrt(
    mediaWidths.reduce((a, b) => a + (b - mean) ** 2, 0) / (mediaWidths.length || 1),
  );

  const sheet = document.querySelector(".paper-sheet");
  return {
    typeRungs: [...sizes].sort((a, b) => a - b),
    bandSpread: [...bands],
    centredBlocks,
    cardGrids,
    crossings,
    mediaCount: mediaWidths.length,
    mediaSpread: mean ? Number((sd / mean).toFixed(2)) : 0,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    clipped,
    paper: sheet
      ? {
          opacity: getComputedStyle(sheet).opacity,
          blend: getComputedStyle(sheet).mixBlendMode,
          events: getComputedStyle(sheet).pointerEvents,
        }
      : null,
  };
};

const log = [];
const say = (l) => {
  log.push(l);
  console.log(l);
};

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--enable-unsafe-swiftshader", "--in-process-gpu"],
});
process.on("exit", () => void browser.close().catch(() => undefined));

let problems = 0;

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  for (const spec of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(BASE + spec.path, { waitUntil: "load" });
    await page.waitForTimeout(2600);
    // Walk the page so lazy media and scroll-driven layout settle.
    await page.evaluate(async () => {
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += window.innerHeight * 0.9) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForTimeout(500);

    const r = await page.evaluate(MEASURE);
    await writeFile(`${OUT}/${vp.tag}-${spec.name}.png`, await page.screenshot({ fullPage: false }));

    const flags = [];
    if (r.overflow > 0) flags.push(`OVERFLOW=${r.overflow}`);
    if (r.clipped.length) flags.push(`CLIPPED=${r.clipped.length}`);
    if (errors.length) flags.push(`ERRORS=${errors.length}`);
    if (!r.paper) flags.push("NO-PAPER");
    if (r.paper && r.paper.events !== "none") flags.push("PAPER-BLOCKS-POINTER");
    if (flags.length) problems++;

    say(
      `[${vp.tag}] ${spec.name.padEnd(9)} rungs=${String(r.typeRungs.length).padStart(2)} ` +
        `bands=${String(r.bandSpread.length).padStart(2)} centred=${r.centredBlocks} ` +
        `cardGrids=${r.cardGrids} crossings=${r.crossings} ` +
        `mediaCV=${r.mediaSpread} (n=${r.mediaCount})` +
        (flags.length ? `  ⚠ ${flags.join(" ")}` : "  ok"),
    );
    if (vp.tag === "1440") say(`            sizes: ${r.typeRungs.join(" ")}`);
    if (r.clipped.length) say(`            clipped: ${r.clipped.slice(0, 3).join(" | ")}`);
    if (errors.length) say(`            error: ${errors[0].slice(0, 160)}`);
    await page.close();
  }
  await ctx.close();
}

await browser.close();
await writeFile(`${OUT}/report.txt`, log.join("\n") + "\n");
say(`\n${problems === 0 ? "no problems" : problems + " page(s) flagged"} — written to ${OUT}`);
process.exitCode = problems === 0 ? 0 : 1;

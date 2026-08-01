/**
 * Bilingual + layout QA. `node scripts/qa-locale.mjs`
 *
 * Loads every route in both languages at three widths and reports, per page:
 * horizontal overflow, console errors, clipped text (any element whose content
 * overflows its own box), how many canvases are mounted, and whether the
 * document direction actually flipped. Screenshots to docs/qa-screens/locale/.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = "http://localhost:4631";
const OUT = "docs/qa-screens/locale";
await mkdir(OUT, { recursive: true });

const VIEWPORTS = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1024", width: 1024, height: 768 },
  { tag: "390", width: 390, height: 844 },
];

const PAGES = [
  { name: "home", path: "/" },
  { name: "design", path: "/design" },
  { name: "art", path: "/art" },
  { name: "about", path: "/about" },
  { name: "contact", path: "/contact" },
  { name: "metafour", path: "/art/metafour" },
];

const log = [];
const say = (l) => {
  log.push(l);
  console.log(l);
};

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--enable-unsafe-swiftshader", "--in-process-gpu"],
});
process.on("exit", () => void browser.close().catch(() => undefined));

for (const locale of ["en", "ar"]) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    // Seed the preference the way the switcher does, before any script runs.
    await ctx.addInitScript(
      (l) => window.localStorage.setItem("diana-locale", l),
      locale,
    );
    for (const spec of PAGES) {
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(BASE + spec.path);
      await page.waitForTimeout(3000);

      const report = await page.evaluate(() => {
        const root = document.documentElement;
        // Any element whose own text overflows its box horizontally.
        const clipped = [];
        for (const el of document.querySelectorAll("main *, header *, footer *")) {
          if (el.children.length > 0) continue;
          // sr-only text is clipped to a 1px box on purpose; and an element
          // inside the hidden language branch has no layout worth measuring.
          if (el.closest(".sr-only")) continue;
          if (el.className && String(el.className).includes("sr-only")) continue;
          // split-text leaves a 1px visually-hidden clone of the original
          // string so screen readers keep reading it; it is clipped by design.
          if (el.hasAttribute("data-split-sr") || el.closest("[data-split-sr]")) continue;
          const text = el.textContent?.trim();
          if (!text) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.overflow === "visible") continue;
          if (!el.getClientRects().length) continue;
          if (el.scrollWidth > el.clientWidth + 2) {
            clipped.push(`${el.tagName}.${el.className}: ${text.slice(0, 40)}`);
          }
        }
        // Visible language leakage: any branch of the wrong language showing.
        const wrong = root.dataset.locale === "ar" ? "en" : "ar";
        const leaked = [...document.querySelectorAll(`[data-lang="${wrong}"]`)].filter(
          (el) => getComputedStyle(el).display !== "none",
        ).length;
        return {
          dir: root.dir,
          lang: root.lang,
          locale: root.dataset.locale,
          overflow: root.scrollWidth - root.clientWidth,
          canvases: document.querySelectorAll("main canvas").length,
          clipped,
          leaked,
        };
      });

      await writeFile(
        `${OUT}/${locale}-${vp.tag}-${spec.name}.png`,
        await page.screenshot(),
      );

      const flags = [];
      if (report.overflow > 0) flags.push(`OVERFLOW=${report.overflow}`);
      if (report.clipped.length) flags.push(`CLIPPED=${report.clipped.length}`);
      if (report.leaked) flags.push(`LANG-LEAK=${report.leaked}`);
      if (errors.length) flags.push(`ERRORS=${errors.length}`);
      const wantDir = locale === "ar" ? "rtl" : "ltr";
      if (report.dir !== wantDir) flags.push(`DIR=${report.dir}`);

      say(
        `[${locale}] ${vp.tag} ${spec.name.padEnd(9)} dir=${report.dir} canvas=${report.canvases}` +
          (flags.length ? `  ⚠ ${flags.join(" ")}` : "  ok"),
      );
      if (report.clipped.length) say(`        clipped: ${report.clipped.slice(0, 3).join(" | ")}`);
      if (errors.length) say(`        error: ${errors[0].slice(0, 150)}`);
      await page.close();
    }
    await ctx.close();
  }
}

await browser.close();
await writeFile(`${OUT}/report.txt`, log.join("\n") + "\n");
console.log("\nwritten to", OUT);

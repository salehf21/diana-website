// Visual QA sweep. `node scripts/shoot.mjs [name...]`, VIEWPORTS=1920,390 env.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = "http://localhost:4631";
const OUT = "docs/qa-screens";
await mkdir(OUT, { recursive: true });

const VIEWPORTS = [
  { tag: "1920", width: 1920, height: 1080 },
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1024", width: 1024, height: 768 },
  { tag: "768", width: 768, height: 1024 },
  { tag: "390", width: 390, height: 844 },
];

const PAGES = [
  { name: "home", path: "/", scrolls: [900, 2200, 3600, 5200, 7000, 9000, 11000] },
  { name: "design", path: "/design", scrolls: [800, 1800, 3000, 4400, 6000, 7600] },
  { name: "art", path: "/art", scrolls: [800, 1800, 3000, 4400] },
  { name: "about", path: "/about", scrolls: [900, 2000, 3400, 4800] },
  { name: "contact", path: "/contact", scrolls: [600] },
  { name: "metafour", path: "/art/metafour", scrolls: [900, 2200, 3600, 5000] },
  { name: "binzaid", path: "/design/bin-zaid", scrolls: [900, 1800] },
  { name: "icekadenya", path: "/design/icekadenya", scrolls: [900] },
  { name: "logofolio", path: "/design/logofolio", scrolls: [900, 1800] },
  { name: "zad", path: "/art/zad", scrolls: [1000, 2600, 4200] },
];

const wanted = process.argv.slice(2);
const viewportTags = (process.env.VIEWPORTS ?? "1440").split(",");
const pages = wanted.length ? PAGES.filter((p) => wanted.includes(p.name)) : PAGES;

const browser = await chromium.launch();
for (const vp of VIEWPORTS.filter((v) => viewportTags.includes(v.tag))) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  for (const spec of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + spec.path);
    await page.waitForTimeout(2800);
    await page.screenshot({ path: `${OUT}/${vp.tag}-${spec.name}-00.png` });
    let i = 0;
    for (const y of spec.scrolls) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(1300);
      await page.screenshot({
        path: `${OUT}/${vp.tag}-${spec.name}-${String(++i).padStart(2, "0")}.png`,
      });
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    console.log(
      `${vp.tag} ${spec.name.padEnd(12)} overflow=${overflow} errors=${errors.length}` +
        (errors.length ? ` :: ${errors[0].slice(0, 140)}` : ""),
    );
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log("done");

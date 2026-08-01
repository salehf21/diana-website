import { chromium } from "@playwright/test";
import fs from "fs";

const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const BASE = "http://localhost:4631";

const pages = [
  { key: "home", path: "/", mid: true },
  { key: "work", path: "/work", mid: false },
  { key: "zad", path: "/work/zad", mid: false },
  { key: "it-grows-within", path: "/work/it-grows-within", mid: true },
  { key: "all-that-pulse", path: "/work/all-that-pulse", mid: true },
  { key: "metafour", path: "/work/metafour", mid: true },
  { key: "palestine-books", path: "/work/palestine-books", mid: false },
  { key: "about", path: "/about", mid: false },
];

const viewports = [
  [1920, 1080], [1440, 900], [1280, 800], [1024, 768],
  [768, 1024], [430, 932], [390, 844], [360, 800],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runViewport(browser, [w, h]) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    isMobile: w <= 430,
    hasTouch: w <= 430,
  });
  const page = await ctx.newPage();
  const results = [];
  for (const p of pages) {
    try {
      await page.goto(BASE + p.path, { waitUntil: "load", timeout: 30000 });
      await sleep(2500);
      const overflow = await page.evaluate(() => {
        const d = document.documentElement;
        return {
          scrollWidth: d.scrollWidth,
          clientWidth: d.clientWidth,
          diff: d.scrollWidth - d.clientWidth,
          docHeight: d.scrollHeight,
        };
      });
      await page.screenshot({ path: `${OUT}/${w}-${p.key}-top.png` });
      let midInfo = null;
      if (p.mid) {
        const y = Math.floor(overflow.docHeight / 2);
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await sleep(1200);
        await page.screenshot({ path: `${OUT}/${w}-${p.key}-mid.png` });
        midInfo = y;
      }
      results.push({ vp: w, page: p.key, overflow: overflow.diff, scrollWidth: overflow.scrollWidth, clientWidth: overflow.clientWidth, docHeight: overflow.docHeight, midY: midInfo });
    } catch (e) {
      results.push({ vp: w, page: p.key, error: String(e).slice(0, 200) });
    }
  }
  await ctx.close();
  return results;
}

const browser = await chromium.launch();
const all = [];
// run 4 viewports concurrently, two batches
for (let i = 0; i < viewports.length; i += 4) {
  const batch = viewports.slice(i, i + 4);
  const res = await Promise.all(batch.map((vp) => runViewport(browser, vp)));
  res.forEach((r) => all.push(...r));
}
await browser.close();
fs.writeFileSync(`${OUT}/qa-overflow.json`, JSON.stringify(all, null, 2));
console.log(JSON.stringify(all.filter((r) => r.error || r.overflow > 1), null, 2));
console.log("TOTAL", all.length);

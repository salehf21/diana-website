import { chromium } from "@playwright/test";
const browser = await chromium.launch();
async function run(vw, vh, tag, scrolls) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4631/");
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `docs/qa-screens/v2-${tag}-top.png` });
  let i = 0;
  for (const y of scrolls) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `docs/qa-screens/v2-${tag}-s${++i}.png` });
  }
  // overflow check
  const ow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(tag, "overflow:", ow);
  await ctx.close();
}
await run(1440, 900, "home", [1000, 2100, 3200, 4400, 5600, 6800, 8200]);
await run(768, 1024, "home768", [1600, 3400]);
const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
const page = await ctx.newPage();
await page.goto("http://localhost:4631/work");
await page.waitForTimeout(2500);
const ow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log("work768 overflow:", ow);
await page.screenshot({ path: "docs/qa-screens/v2-work768.png" });
await browser.close();
console.log("done");

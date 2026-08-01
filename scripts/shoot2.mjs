import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
async function shot(path, name, scrolls = []) {
  const page = await ctx.newPage();
  await page.goto("http://localhost:4631" + path);
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `docs/qa-screens/${name}-top.png` });
  let i = 0;
  for (const y of scrolls) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `docs/qa-screens/${name}-s${++i}.png` });
  }
  await page.close();
}
await shot("/", "fix-home", [7200]);
await shot("/work/zad", "fix-zad", [900, 3600]);
await shot("/work/it-grows-within", "fix-igw", [1200]);
await browser.close();
console.log("done");

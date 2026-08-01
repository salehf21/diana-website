import { chromium } from "@playwright/test";

const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const BASE = "http://localhost:4631";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

// loader capture
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/loader-700ms.png` });
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/loader-1600ms.png` });
await page.waitForTimeout(5000);

for (const y of [450, 1500, 4000, 6300, 6800]) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/home2-${y}.png` });
  console.log("captured", y);
}

// hover a chapter title to see micro-interaction
await page.evaluate(() => window.scrollTo(0, 2200));
await page.waitForTimeout(2000);
const link = page.locator("text=VIEW CASE").first();
try {
  await link.hover({ timeout: 3000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/hover-viewcase.png` });
} catch (e) { console.log("hover fail", e.message); }

await browser.close();

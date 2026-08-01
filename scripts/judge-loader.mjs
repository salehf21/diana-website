import { chromium } from "@playwright/test";
const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:4631/", { waitUntil: "domcontentloaded" });
const t0 = Date.now();
for (const t of [300, 1000, 1400, 1900, 2400, 3000, 3800]) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${OUT}/ld-${t}.png` });
}
await browser.close();

import { chromium } from "@playwright/test";

const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const BASE = "http://localhost:4631";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

async function capture(url, positions, prefix) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  // let loader finish
  await page.waitForTimeout(6000);
  const total = await page.evaluate(() => document.body.scrollHeight);
  console.log(`${url} scrollHeight=${total}`);
  for (const y of positions) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/${prefix}-${y}.png` });
    console.log(`captured ${prefix}-${y}`);
  }
}

await capture("/", [0, 900, 2200, 3400, 4600, 5800, 7200, 8600, 9800], "home");
await capture("/work/zad", [0, 1800, 3800], "zad");
await capture("/work/it-grows-within", [0, 1800, 3800], "igw");

await browser.close();

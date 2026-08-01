import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto("http://localhost:4631/", { waitUntil: "networkidle", timeout: 45000 });
await page.waitForTimeout(4000);
console.log(JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll("canvas")).map((c) => ({ w: c.width, h: c.height, clientW: c.clientWidth, clientH: c.clientHeight, dpr: devicePixelRatio }))
)));
await browser.close();

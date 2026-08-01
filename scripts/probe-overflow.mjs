import { chromium, devices } from "@playwright/test";
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();
await page.goto("http://localhost:4631/work/all-that-pulse");
await page.waitForTimeout(3000);
const culprits = await page.evaluate(() => {
  const docW = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.right > docW + 1 || r.left < -1) {
      out.push(`${el.tagName}.${(el.className||"").toString().slice(0,60)} right=${Math.round(r.right)} left=${Math.round(r.left)} w=${Math.round(r.width)}`);
    }
  }
  return { docW, scrollW: document.documentElement.scrollWidth, out: out.slice(0, 12) };
});
console.log(JSON.stringify(culprits, null, 1));
await browser.close();

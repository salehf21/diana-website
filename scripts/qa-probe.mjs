import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 768, height: 1024 } });
await page.goto("http://localhost:4631/work", { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 2500));
const culprits = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const out = [];
  document.querySelectorAll("*").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 && r.width > 0) {
      out.push({
        tag: el.tagName,
        cls: (el.className || "").toString().slice(0, 80),
        text: (el.textContent || "").trim().slice(0, 40),
        right: Math.round(r.right),
        width: Math.round(r.width),
      });
    }
  });
  return out.slice(0, 15);
});
console.log(JSON.stringify(culprits, null, 2));

const header = await page.evaluate(() => {
  const h = document.querySelector("header") || document.querySelector("nav");
  if (!h) return null;
  const cs = getComputedStyle(h);
  return { position: cs.position, background: cs.backgroundColor, mixBlend: cs.mixBlendMode, zIndex: cs.zIndex, backdrop: cs.backdropFilter };
});
console.log("HEADER", JSON.stringify(header));
await browser.close();

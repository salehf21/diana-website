import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const reqs = [];
let phase = "initial";
page.on("response", async (res) => {
  const url = res.url();
  if (!/\.(mp4|webm)(\?|$)/.test(url)) return;
  let bytes = 0;
  try {
    bytes = (await res.body()).length;
  } catch {
    bytes = Number(res.headers()["content-length"] || 0);
  }
  reqs.push({ url: url.replace("http://localhost:4631", ""), bytes, phase, status: res.status(), range: undefined });
});
page.on("request", (req) => {
  const url = req.url();
  if (/\.(mp4|webm)(\?|$)/.test(url)) {
    console.log(`[req ${phase}] ${url.replace("http://localhost:4631", "")} range=${req.headers()["range"] || "-"}`);
  }
});

await page.goto("http://localhost:4631/work/zad", { waitUntil: "networkidle", timeout: 45000 });
await page.waitForTimeout(3500);
console.log("--- after initial load (no scroll): video requests above ---");

// find video element position
const vidInfo = await page.evaluate(() => {
  const v = document.querySelector("video");
  if (!v) return null;
  const r = v.getBoundingClientRect();
  return { top: r.top + window.scrollY, src: v.currentSrc || v.getAttribute("src"), preload: v.preload, networkState: v.networkState, readyState: v.readyState };
});
console.log("video element:", JSON.stringify(vidInfo));

// scroll to just above the video (500px above), wait, check no load yet? then into view
phase = "approach";
if (vidInfo) {
  await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 1600)), vidInfo.top);
  await page.waitForTimeout(1200);
  console.log("--- after scrolling to 1600px above video ---");
  phase = "inview";
  await page.evaluate((y) => window.scrollTo(0, y - 300), vidInfo.top);
  await page.waitForTimeout(2500);
  const st = await page.evaluate(() => {
    const v = document.querySelector("video");
    return { paused: v.paused, readyState: v.readyState, currentTime: v.currentTime, src: (v.currentSrc || "").split("/").pop() };
  });
  console.log("--- video in view ---", JSON.stringify(st));
}

const preClick = reqs.filter((r) => r.url.includes("zad-full"));
console.log("zad-full requests BEFORE click:", preClick.length);

// click play full film
phase = "clicked-full";
const btn = page.getByRole("button", { name: /play full film/i });
const btnCount = await btn.count();
console.log("play-full-film button count:", btnCount);
if (btnCount) {
  await btn.first().click();
  await page.waitForTimeout(3000);
  const st = await page.evaluate(() => {
    const v = document.querySelector("video");
    return { paused: v.paused, readyState: v.readyState, src: (v.currentSrc || "").split("/").pop() };
  });
  console.log("after click:", JSON.stringify(st));
}

console.log("\nAll video responses:");
for (const r of reqs) console.log(` [${r.phase}] ${r.status} ${(r.bytes / 1024).toFixed(0)} KB ${r.url}`);
await browser.close();

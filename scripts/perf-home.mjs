import { chromium } from "@playwright/test";

const SCRATCH = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";

function classify(url, ct) {
  if (/\.(mp4|webm|mov)(\?|$)/.test(url) || (ct || "").startsWith("video/")) return "video";
  if (/\.(webp|png|jpe?g|gif|avif|svg)(\?|$)/.test(url) || (ct || "").startsWith("image/")) return "image";
  if (/\.js(\?|$)/.test(url)) return "js";
  if (/\.css(\?|$)/.test(url)) return "css";
  if (/\.(woff2?|ttf|otf)(\?|$)/.test(url)) return "font";
  return "other";
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const reqs = []; // { url, type, bytes, phase }
let phase = "initial";

page.on("response", async (res) => {
  const url = res.url();
  let bytes = 0;
  try {
    const body = await res.body();
    bytes = body.length;
  } catch {
    bytes = Number(res.headers()["content-length"] || 0);
  }
  reqs.push({ url, type: classify(url, res.headers()["content-type"]), bytes, phase, status: res.status() });
});

await page.goto("http://localhost:4631/", { waitUntil: "networkidle", timeout: 45000 });
// let loader/intro settle
await page.waitForTimeout(4000);
await page.waitForLoadState("networkidle").catch(() => {});

function summarize(list) {
  const byType = {};
  for (const r of list) {
    byType[r.type] = byType[r.type] || { count: 0, bytes: 0 };
    byType[r.type].count++;
    byType[r.type].bytes += r.bytes;
  }
  const total = list.reduce((a, r) => a + r.bytes, 0);
  return { total, byType };
}

const initial = reqs.filter((r) => r.phase === "initial");
const initSum = summarize(initial);
console.log("=== INITIAL LOAD (before scroll) ===");
console.log("total bytes:", initSum.total, `(${(initSum.total / 1048576).toFixed(2)} MB)`);
for (const [t, v] of Object.entries(initSum.byType)) console.log(` ${t}: ${v.count} reqs, ${(v.bytes / 1024).toFixed(1)} KB`);
const initVideos = initial.filter((r) => r.type === "video");
console.log("videos loaded before scroll:", JSON.stringify(initVideos.map((v) => ({ url: v.url, bytes: v.bytes }))));
console.log("top 10 initial requests by size:");
for (const r of [...initial].sort((a, b) => b.bytes - a.bytes).slice(0, 10))
  console.log(`  ${(r.bytes / 1024).toFixed(1)} KB  ${r.url.replace("http://localhost:4631", "")}`);

// count images with loading=lazy below fold not yet loaded
const imgState = await page.evaluate(() =>
  Array.from(document.images).map((i) => ({ src: i.currentSrc || i.src, complete: i.complete, lazy: i.loading, top: i.getBoundingClientRect().top }))
);
console.log("img elements total:", imgState.length, "loaded:", imgState.filter((i) => i.complete && i.src).length);

// ---- scroll phase ----
phase = "scroll";
const height = await page.evaluate(() => document.body.scrollHeight);
console.log("\npage scrollHeight:", height);
const steps = 14;
const perStepCounts = [];
for (let i = 1; i <= steps; i++) {
  await page.evaluate((y) => window.scrollTo(0, y), (height * i) / steps);
  await page.waitForTimeout(600);
  perStepCounts.push(reqs.filter((r) => r.phase === "scroll" && r.type === "image").length);
}
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(1500);

const scrollReqs = reqs.filter((r) => r.phase === "scroll");
const scrollSum = summarize(scrollReqs);
console.log("\n=== SCROLL PHASE (to bottom) ===");
console.log("total bytes during scroll:", scrollSum.total, `(${(scrollSum.total / 1048576).toFixed(2)} MB)`);
for (const [t, v] of Object.entries(scrollSum.byType)) console.log(` ${t}: ${v.count} reqs, ${(v.bytes / 1024).toFixed(1)} KB`);
console.log("cumulative image reqs after each scroll step:", perStepCounts.join(","));
const scrollVideos = scrollReqs.filter((r) => r.type === "video");
console.log("videos during scroll:", JSON.stringify(scrollVideos.map((v) => ({ url: v.url, bytes: v.bytes }))));

const grand = summarize(reqs);
console.log("\nGRAND TOTAL:", (grand.total / 1048576).toFixed(2), "MB across", reqs.length, "responses");

await page.screenshot({ path: `${SCRATCH}/perf-home-bottom.png` });
await browser.close();

import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto("http://localhost:4631/", { waitUntil: "networkidle", timeout: 45000 });
await page.waitForTimeout(4500); // loader/intro settles

// --- canvas idle instrumentation: wrap 2d context draw calls ---
await page.evaluate(() => {
  window.__drawCalls = 0;
  window.__rafTicks = 0;
  const origClear = CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect = function (...a) {
    window.__drawCalls++;
    return origClear.apply(this, a);
  };
  const origRaf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => origRaf((t) => { window.__rafTicks++; cb(t); });
});

// idle 3s, no interaction
await page.waitForTimeout(3000);
const idle = await page.evaluate(() => ({ drawCalls: window.__drawCalls, rafTicks: window.__rafTicks }));
console.log("IDLE 3s: canvas clearRect calls =", idle.drawCalls, "| rAF callbacks =", idle.rafTicks);

// canvas DPR check
const canvasInfo = await page.evaluate(() => {
  return Array.from(document.querySelectorAll("canvas")).map((c) => ({
    w: c.width, h: c.height, clientW: c.clientWidth, clientH: c.clientHeight,
    ratioW: +(c.width / c.clientWidth).toFixed(3), dpr: window.devicePixelRatio,
  }));
});
console.log("canvas DPR:", JSON.stringify(canvasInfo));

// --- 5s scroll FPS via rAF timestamps, using smooth programmatic scroll ---
const fps = await page.evaluate(async () => {
  const frames = [];
  let running = true;
  const tick = (t) => { frames.push(t); if (running) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);

  const start = performance.now();
  const dur = 5000;
  const target = document.body.scrollHeight - innerHeight;
  await new Promise((resolve) => {
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      scrollTo(0, target * p);
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  running = false;

  const deltas = [];
  for (let i = 1; i < frames.length; i++) deltas.push(frames[i] - frames[i - 1]);
  deltas.sort((a, b) => a - b);
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const p95 = deltas[Math.floor(deltas.length * 0.95)];
  const worst = deltas[deltas.length - 1];
  const long = deltas.filter((d) => d > 22.2).length; // < 45fps frames
  // sustained: 1s rolling windows
  const winFps = [];
  let w0 = 0;
  for (let i = 0; i < frames.length; i++) {
    while (frames[i] - frames[w0] > 1000) w0++;
    if (frames[i] - frames[w0] > 900) winFps.push(((i - w0) / (frames[i] - frames[w0])) * 1000);
  }
  return {
    frames: frames.length,
    avgFps: +(1000 / avg).toFixed(1),
    p95FrameMs: +p95.toFixed(1),
    worstFrameMs: +worst.toFixed(1),
    framesBelow45fps: long,
    minWindowFps: +Math.min(...winFps).toFixed(1),
  };
});
console.log("SCROLL 5s FPS:", JSON.stringify(fps));

// post-scroll idle again (bottom of page)
await page.evaluate(() => { window.__drawCalls = 0; });
await page.waitForTimeout(3000);
const idle2 = await page.evaluate(() => window.__drawCalls);
console.log("IDLE 3s at bottom: canvas clearRect calls =", idle2);

await browser.close();

import { chromium } from "@playwright/test";

const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const BASE = "http://localhost:4631";

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // ---------- HOME reduced motion ----------
  const t0 = Date.now();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.querySelector("[data-loader-text]"), null, { timeout: 12000 });
  console.log("=== REDUCED / loader gone after", Date.now() - t0, "ms (from domcontentloaded start)");
  await page.waitForTimeout(500);

  // Heading visibility above the fold
  const heroState = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const spans = [...document.querySelectorAll("h1 [data-reveal]")];
    return {
      h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
      revealSpans: spans.map((s) => ({
        text: s.textContent?.trim(),
        opacity: getComputedStyle(s).opacity,
        transform: getComputedStyle(s).transform,
        childYPercent: s.querySelector("span") ? getComputedStyle(s.querySelector("span")).transform : "no-split",
      })),
    };
  });
  console.log("hero:", JSON.stringify(heroState, null, 1));
  await page.screenshot({ path: OUT + "/rm-01-home-top.png" });

  // No autoplaying video/heavy animation on home
  const homeMedia = await page.evaluate(() => ({
    videos: [...document.querySelectorAll("video")].map((v) => ({ src: v.currentSrc, paused: v.paused, autoplay: v.autoplay })),
    marqueeAnim: [...document.querySelectorAll(".marquee-track")].map((t) => getComputedStyle(t).animationName),
    marqueeRunning: [...document.querySelectorAll(".marquee-track")].map((t) => t.getAnimations().length),
  }));
  console.log("home media:", JSON.stringify(homeMedia));

  // Scroll through entire page checking every data-reveal becomes visible
  const total = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= total; y += 700) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(180);
  }
  await page.waitForTimeout(600);
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll("[data-reveal]")]
      .map((el) => ({
        kind: el.dataset.reveal,
        text: (el.textContent || el.querySelector("img")?.alt || "").trim().slice(0, 40),
        opacity: getComputedStyle(el).opacity,
        top: Math.round(el.getBoundingClientRect().top + scrollY),
      }))
      .filter((x) => parseFloat(x.opacity) < 0.9),
  );
  console.log("still-hidden [data-reveal] after full scroll:", JSON.stringify(hidden, null, 1));
  // highlight statement chars
  const highlight = await page.evaluate(() => {
    const el = document.querySelector("[data-highlight]");
    if (!el) return null;
    const chars = el.querySelectorAll("span span");
    return { split: chars.length, opacity: getComputedStyle(el).opacity, sampleChar: chars[0] ? getComputedStyle(chars[0]).opacity : "unsplit" };
  });
  console.log("highlight statement:", JSON.stringify(highlight));
  await page.evaluate(() => window.scrollTo(0, 2200));
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + "/rm-02-home-chapter.png" });
  // Marquee section screenshot
  await page.evaluate(() => document.querySelector(".marquee-track")?.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + "/rm-03-home-marquee.png" });

  // Marquee keyboard under reduced motion: tab to a marquee button, verify static + visible
  const mq = await page.evaluate(() => {
    const btns = [...document.querySelectorAll(".marquee-track button[tabindex='0']")];
    const b = btns[5] || btns[0];
    b?.focus();
    const r = b?.getBoundingClientRect();
    return {
      anims: document.querySelector(".marquee-track")?.getAnimations().length,
      focusedInView: r ? r.left >= 0 && r.right <= innerWidth : null,
      focusVisible: b?.matches(":focus-visible"),
      // does the row show anything at all when animation is off?
      trackTransform: getComputedStyle(document.querySelectorAll(".marquee-track")[1] || document.querySelector(".marquee-track")).transform,
      row2Direction: document.querySelectorAll(".marquee-track")[1]?.parentElement?.style.direction,
    };
  });
  console.log("marquee reduced+keyboard:", JSON.stringify(mq));
  await page.screenshot({ path: OUT + "/rm-04-marquee-focus.png" });

  // ---------- /work/zad reduced motion ----------
  const t1 = Date.now();
  await page.goto(BASE + "/work/zad", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  console.log("=== REDUCED /work/zad loaded", Date.now() - t1, "ms");
  const zadTop = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const v = document.querySelector("video");
    v?.scrollIntoView({ block: "center" });
    return { h1Text: h1?.textContent?.trim(), h1Opacity: h1 ? getComputedStyle(h1).opacity : null };
  });
  await page.waitForTimeout(1200);
  const zadVideo = await page.evaluate(() => {
    const v = document.querySelector("video");
    return v ? { paused: v.paused, controls: v.controls, muted: v.muted, preload: v.preload, currentTime: v.currentTime, hasPlayOverlay: !!document.querySelector("figure button") } : null;
  });
  console.log("zad h1:", JSON.stringify(zadTop), "video after in-view 1.2s:", JSON.stringify(zadVideo));
  await page.screenshot({ path: OUT + "/rm-05-zad-video.png" });

  // full scroll of zad checking reveals
  const ztotal = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= ztotal; y += 700) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(500);
  const zhidden = await page.evaluate(() =>
    [...document.querySelectorAll("[data-reveal]")]
      .map((el) => ({
        kind: el.dataset.reveal,
        text: (el.textContent || el.querySelector("img")?.alt || "").trim().slice(0, 40),
        opacity: getComputedStyle(el).opacity,
      }))
      .filter((x) => parseFloat(x.opacity) < 0.9),
  );
  console.log("zad still-hidden reveals:", JSON.stringify(zhidden, null, 1));
  // did any video start playing during scroll?
  const zvid2 = await page.evaluate(() => [...document.querySelectorAll("video")].map((v) => ({ paused: v.paused, t: v.currentTime })));
  console.log("zad videos after scroll:", JSON.stringify(zvid2));
  await page.screenshot({ path: OUT + "/rm-06-zad-bottom.png" });

  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });

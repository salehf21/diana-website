import { chromium } from "@playwright/test";

const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";
const BASE = "http://localhost:4631";

const activeInfo = () => ({
  tag: document.activeElement?.tagName,
  text: (document.activeElement?.textContent || "").trim().slice(0, 40),
  cls: (document.activeElement?.className || "").toString().slice(0, 60),
  aria: document.activeElement?.getAttribute("aria-label"),
  href: document.activeElement?.getAttribute("href"),
  focusVisible: document.activeElement?.matches(":focus-visible") ?? false,
  outline: document.activeElement ? getComputedStyle(document.activeElement).outlineStyle + " " + getComputedStyle(document.activeElement).outlineWidth : null,
  rect: document.activeElement ? (() => { const r = document.activeElement.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })() : null,
  inViewport: document.activeElement ? (() => { const r = document.activeElement.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; })() : null,
});

async function waitLoaderGone(page) {
  await page.waitForFunction(() => !document.querySelector("[data-loader-text]"), null, { timeout: 12000 });
}

const run = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // ---------- HOME keyboard pass ----------
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await waitLoaderGone(page);
  await page.waitForTimeout(600);

  const seq = [];
  for (let i = 0; i < 45; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(40);
    seq.push(await page.evaluate(activeInfo));
    if (i === 0) await page.screenshot({ path: OUT + "/kb-01-first-tab.png" });
    if (i === 2) await page.screenshot({ path: OUT + "/kb-02-nav-focus.png" });
  }
  console.log("=== HOME TAB SEQUENCE ===");
  seq.forEach((s, i) => console.log(i + 1, JSON.stringify(s)));

  // Skip link activation
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await waitLoaderGone(page);
  await page.waitForTimeout(400);
  await page.keyboard.press("Tab");
  const skipInfo = await page.evaluate(activeInfo);
  await page.screenshot({ path: OUT + "/kb-03-skiplink.png" });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(800);
  const afterSkip = await page.evaluate(() => ({
    hash: location.hash,
    scrollY: Math.round(scrollY),
    active: document.activeElement?.tagName,
    activeId: document.activeElement?.id,
  }));
  console.log("=== SKIP LINK ===", JSON.stringify(skipInfo), "after Enter:", JSON.stringify(afterSkip));
  // Where does the NEXT tab land after skip link activation?
  await page.keyboard.press("Tab");
  console.log("tab after skip:", JSON.stringify(await page.evaluate(activeInfo)));

  // Email copy button: focus + Enter, check any visible feedback
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll("footer button")];
    btns[0]?.scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(800);
  const emailBtn = page.locator("footer button", { hasText: "hello@" });
  await emailBtn.focus();
  await page.waitForTimeout(200);
  const emailFocus = await page.evaluate(activeInfo);
  await page.screenshot({ path: OUT + "/kb-04-email-focus.png" });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const feedback = await page.evaluate(() => {
    const pill = document.querySelector(".diana-cursor-pill");
    const live = [...document.querySelectorAll("[aria-live], [role=status], [role=alert]")].map((e) => e.textContent?.trim());
    return {
      pillExists: !!pill,
      pillOpacity: pill ? getComputedStyle(pill).opacity : null,
      pillText: pill?.textContent,
      liveRegions: live,
    };
  });
  console.log("=== EMAIL COPY (keyboard) ===", JSON.stringify(emailFocus), "feedback:", JSON.stringify(feedback));

  // Marquee buttons: focus one, check visibility + animation state
  const marquee = await page.evaluate(() => {
    const track = document.querySelector(".marquee-track");
    track?.scrollIntoView({ block: "center" });
    return { anim: track ? getComputedStyle(track).animationName : null };
  });
  await page.waitForTimeout(600);
  const marqueeBtns = page.locator(".marquee-track button[tabindex='0']");
  const count = await marqueeBtns.count();
  // Focus first and a middle one
  await marqueeBtns.nth(0).focus();
  await page.waitForTimeout(3000); // let animation carry it
  const mFocus1 = await page.evaluate(activeInfo);
  await page.screenshot({ path: OUT + "/kb-05-marquee-focus.png" });
  const mid = Math.floor(count / 2) + 3;
  await marqueeBtns.nth(Math.min(mid, count - 1)).focus();
  await page.waitForTimeout(200);
  const mFocus2 = await page.evaluate(activeInfo);
  const liveLabel = await page.evaluate(() => document.querySelector("[aria-live=polite]")?.textContent?.trim());
  console.log("=== MARQUEE ===", "anim:", marquee.anim, "focusable count:", count);
  console.log("first-btn after 3s:", JSON.stringify(mFocus1));
  console.log("mid-btn:", JSON.stringify(mFocus2), "live label:", liveLabel);

  // DragStrip: focusable? arrow keys scroll?
  const strip = page.locator("[role=region][aria-label*='Campaigns']");
  await strip.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  await strip.focus();
  const stripFocus = await page.evaluate(activeInfo);
  const before = await strip.evaluate((el) => el.scrollLeft);
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  const after = await strip.evaluate((el) => el.scrollLeft);
  await page.screenshot({ path: OUT + "/kb-06-dragstrip-focus.png" });
  // Tab into strip children — do they scroll into view?
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  const stripChild = await page.evaluate(activeInfo);
  console.log("=== DRAGSTRIP ===", JSON.stringify(stripFocus), "arrowScroll:", before, "->", after, "3rd child:", JSON.stringify(stripChild));

  // TransitionLink keyboard navigation + focus after route change
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await waitLoaderGone(page);
  await page.waitForTimeout(400);
  // focus the "work" nav link and press Enter
  await page.locator("header nav a", { hasText: "work" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(2500);
  const afterNav = await page.evaluate(() => ({
    url: location.pathname,
    active: document.activeElement?.tagName,
    activeText: (document.activeElement?.textContent || "").trim().slice(0, 30),
    scrollY: Math.round(scrollY),
    bodyOverflow: getComputedStyle(document.body).overflow,
  }));
  console.log("=== AFTER NAV (Enter on TransitionLink) ===", JSON.stringify(afterNav));
  // first Tab after nav — where does it go?
  await page.keyboard.press("Tab");
  console.log("first tab on /work:", JSON.stringify(await page.evaluate(activeInfo)));
  await page.screenshot({ path: OUT + "/kb-07-after-nav.png" });

  // ---------- /work/zad keyboard pass ----------
  await page.goto(BASE + "/work/zad", { waitUntil: "networkidle" });
  await waitLoaderGone(page).catch(() => {});
  await page.waitForTimeout(800);
  const zadSeq = [];
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(60);
    const info = await page.evaluate(activeInfo);
    zadSeq.push(info);
    if (info.text.includes("play full film")) {
      await page.screenshot({ path: OUT + "/kb-08-playfull-focus.png" });
    }
  }
  console.log("=== ZAD TAB SEQUENCE ===");
  zadSeq.forEach((s, i) => console.log(i + 1, JSON.stringify(s)));

  // Activate "play full film" via keyboard
  const playBtn = page.locator("button", { hasText: "play full film" });
  if (await playBtn.count()) {
    await playBtn.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1500);
    await playBtn.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1000);
    const vidState = await page.evaluate(() => {
      const v = document.querySelector("video");
      return { src: v?.currentSrc.split("/").pop(), controls: v?.controls, muted: v?.muted, paused: v?.paused, active: document.activeElement?.tagName };
    });
    console.log("=== PLAY FULL FILM (keyboard) ===", JSON.stringify(vidState));
  } else {
    console.log("play full film button NOT FOUND");
  }

  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });

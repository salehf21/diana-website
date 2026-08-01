import { chromium } from "@playwright/test";

const BASE = "http://localhost:4631";
const OUT = "/private/tmp/claude-501/-Users-salehalghwairi/ccb0b569-e175-43b3-bdc3-d959ab38b2dd/scratchpad";

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => !document.querySelector("[data-loader-text]"), null, { timeout: 12000 });
  await page.waitForTimeout(400);

  // Route announcer after TransitionLink nav
  await page.locator("header nav a", { hasText: "work" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(2500);
  const announcer = await page.evaluate(() => {
    const a = document.querySelector("next-route-announcer");
    return { exists: !!a, text: a?.shadowRoot?.textContent || a?.textContent, title: document.title };
  });
  console.log("route announcer:", JSON.stringify(announcer));

  // Email copy with clipboard permission, keyboard only (no pointer ever moved)
  await page.locator("footer button", { hasText: "hello@" }).evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(900);
  await page.locator("footer button", { hasText: "hello@" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  const fb = await page.evaluate(async () => {
    const pill = document.querySelector(".diana-cursor-pill");
    const r = pill?.getBoundingClientRect();
    let clip = null;
    try { clip = await navigator.clipboard.readText(); } catch { clip = "READ_FAIL"; }
    return {
      clipboard: clip,
      pillText: pill?.textContent,
      pillOpacity: pill ? getComputedStyle(pill).opacity : null,
      pillPos: r ? { x: Math.round(r.x), y: Math.round(r.y) } : null,
      transform: pill ? getComputedStyle(pill).transform : null,
    };
  });
  console.log("copy feedback w/ clipboard perm:", JSON.stringify(fb));
  await page.screenshot({ path: OUT + "/p2-copy-feedback.png" });

  // Focus after clicking an in-content TransitionLink (element unmounts)
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const viewCase = page.locator("a.bracket-link", { hasText: "view case" }).first();
  await viewCase.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(800);
  await viewCase.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ({
    url: location.pathname,
    active: document.activeElement?.tagName,
    scrollY: Math.round(scrollY),
  }));
  console.log("after in-content nav:", JSON.stringify(after));
  // next Tab lands where?
  await page.keyboard.press("Tab");
  console.log("next tab:", JSON.stringify(await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    text: (document.activeElement?.textContent || "").trim().slice(0, 30),
  }))));

  // Loader phase: is content under the aria-hidden loader tabbable?
  const page2 = await ctx.newPage();
  await page2.goto(BASE + "/work/zad", { waitUntil: "domcontentloaded" });
  const during = await page2.evaluate(() => !!document.querySelector("[data-loader-text]"));
  if (during) {
    await page2.keyboard.press("Tab");
    await page2.keyboard.press("Tab");
    const info = await page2.evaluate(() => ({
      loaderStillUp: !!document.querySelector("[data-loader-text]"),
      active: document.activeElement?.tagName,
      text: (document.activeElement?.textContent || "").trim().slice(0, 30),
      insideAriaHidden: !!document.activeElement?.closest("[aria-hidden=true]"),
    }));
    console.log("focus during loader:", JSON.stringify(info));
  } else {
    console.log("loader already gone on zad (session revisit logic n/a — fresh page)");
  }

  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });

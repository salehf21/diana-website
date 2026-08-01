import { chromium } from "@playwright/test";

const BASE = "http://localhost:4631";
const PAGES = ["/", "/work", "/work/zad", "/work/it-grows-within", "/work/all-that-pulse", "/work/logofolio", "/work/metafour", "/about"];

const AR_RE = /[؀-ۿ]/;

const run = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("[data-loader-text]"), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(300);
    const audit = await page.evaluate(() => {
      const AR = /[؀-ۿ]/;
      const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({
        level: +h.tagName[1],
        text: h.textContent?.trim().slice(0, 50),
      }));
      const h1s = headings.filter((h) => h.level === 1).length;
      // heading order violations (skip levels)
      const skips = [];
      let prev = 0;
      for (const h of headings) {
        if (prev && h.level > prev + 1) skips.push(`${prev}->${h.level} at "${h.text}"`);
        prev = h.level;
      }
      const imgs = [...document.querySelectorAll("img")];
      const noAlt = imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.src.split("/").pop());
      const emptyAltNonDecorative = imgs
        .filter((i) => i.getAttribute("alt") === "" && !i.closest("[aria-hidden=true]") && i.getAttribute("aria-hidden") !== "true" && !i.closest("a,button")?.getAttribute("aria-label"))
        .map((i) => ({ src: i.src.split("/").pop(), parent: i.closest("a,button,figure")?.tagName }));
      // arabic text without lang=ar
      const arNoLang = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (AR.test(n.textContent || "")) {
          const el = n.parentElement;
          const langEl = el?.closest("[lang]");
          const dirEl = el?.closest("[dir]");
          arNoLang.push({
            text: n.textContent?.trim().slice(0, 30),
            lang: langEl?.getAttribute("lang"),
            dir: dirEl?.getAttribute("dir") || "NONE",
            tag: el?.tagName + "." + (el?.className || "").toString().slice(0, 25),
          });
        }
      }
      const landmarks = {
        main: document.querySelectorAll("main").length,
        mainId: document.querySelector("main")?.id,
        navs: [...document.querySelectorAll("nav")].map((n) => n.getAttribute("aria-label")),
        regions: [...document.querySelectorAll("[role=region],section[aria-label],section[aria-labelledby]")].map(
          (r) => r.getAttribute("aria-label") || r.getAttribute("aria-labelledby"),
        ),
        header: document.querySelectorAll("header").length,
        footer: document.querySelectorAll("footer").length,
        htmlLang: document.documentElement.lang,
      };
      const unlabeledButtons = [...document.querySelectorAll("button")]
        .filter((b) => !b.textContent?.trim() && !b.getAttribute("aria-label"))
        .length;
      const dlIssues = [...document.querySelectorAll("dl")].length;
      return { headings, h1s, skips, noAlt, emptyAltNonDecorative: emptyAltNonDecorative.slice(0, 8), arNoLang, landmarks, unlabeledButtons, dlIssues, title: document.title };
    });
    console.log("\n########", path, "########");
    console.log("title:", audit.title);
    console.log("h1 count:", audit.h1s, "| heading outline:", audit.headings.map((h) => `h${h.level}:${h.text}`).join(" | "));
    console.log("level skips:", JSON.stringify(audit.skips));
    console.log("imgs w/o alt attr:", JSON.stringify(audit.noAlt));
    console.log("empty-alt non-decorative:", JSON.stringify(audit.emptyAltNonDecorative));
    console.log("arabic runs:", JSON.stringify(audit.arNoLang));
    console.log("landmarks:", JSON.stringify(audit.landmarks));
    console.log("unlabeled buttons:", audit.unlabeledButtons);
  }
  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });

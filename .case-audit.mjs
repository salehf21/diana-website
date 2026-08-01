import { chromium } from "@playwright/test";
const B = "http://localhost:4744";
const routes = ["/design/yamam","/design/rowaq-al-ordon","/design/horans-eagle","/design/icekadenya","/design/logofolio","/art/zad","/art/metafour","/art/it-grows-within","/art/nft-exhibition","/design/al-handal"];
const browser = await chromium.launch();
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({ viewport:{width:w,height:900}, deviceScaleFactor:1 });
  const page = await ctx.newPage();
  for (const r of routes) {
    await page.goto(B+r, { waitUntil:"networkidle" });
    await page.waitForTimeout(400);
    await page.evaluate(()=>{document.querySelectorAll("[data-reveal]").forEach(e=>{e.style.opacity="1";e.style.transform="none";e.style.visibility="visible";e.style.clipPath="none";});});
    await page.waitForTimeout(200);
    const res = await page.evaluate(()=>{
      const dw = document.documentElement.clientWidth;
      const scrollable = document.documentElement.scrollWidth > dw + 1;
      const over = [];
      for (const el of document.querySelectorAll("main *")) {
        const b = el.getBoundingClientRect();
        if (b.width===0||b.height===0) continue;
        if (b.right > dw+1 || b.left < -1) over.push(`${el.tagName}.${String(el.className).slice(0,60)} L=${Math.round(b.left)} R=${Math.round(b.right)}`);
      }
      // distinct font sizes among text-bearing els
      const sizes = new Set();
      for (const el of document.querySelectorAll("main h1,main h2,main p,main span,main li,main dt,main dd")) {
        if (!el.textContent.trim()) continue;
        if (el.children.length && !el.matches("h1,h2,p,li,dt,dd")) continue;
        sizes.add(Math.round(parseFloat(getComputedStyle(el).fontSize)));
      }
      // plate geometry inside CompactCase / rhythm
      const imgs = [...document.querySelectorAll("main img")].map(i=>{const b=i.getBoundingClientRect();return {l:Math.round(b.left),r:Math.round(b.right),w:Math.round(b.width),t:Math.round(b.top+scrollY)};}).filter(x=>x.w>40);
      const h1 = document.querySelector("main h1");
      return { dw, scrollable, over: over.slice(0,8), overN: over.length,
        sizes:[...sizes].sort((a,b)=>a-b), imgs,
        h1size: h1?Math.round(parseFloat(getComputedStyle(h1).fontSize)):null,
        docH: Math.round(document.documentElement.scrollHeight) };
    });
    const lefts = new Set(res.imgs.map(i=>i.l));
    const widths = new Set(res.imgs.map(i=>i.w));
    console.log(`[${w}] ${r}  scroll=${res.scrollable} overflow=${res.overN} h1=${res.h1size}px sizes=${res.sizes.join(",")} imgs=${res.imgs.length} distinctL=${lefts.size} distinctW=${widths.size}`);
    if (res.overN) res.over.forEach(o=>console.log("      OVER:",o));
    if (w===1440) console.log("      boxes:", res.imgs.map(i=>`${i.l}→${i.r}`).join(" "));
  }
  await ctx.close();
}
await browser.close();

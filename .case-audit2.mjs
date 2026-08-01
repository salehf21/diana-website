import { chromium } from "@playwright/test";
const B="http://localhost:4744";
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const page=await ctx.newPage();
const msgs=[];
page.on("console",m=>{if(m.type()==="warning"||m.type()==="error")msgs.push(m.text().slice(0,160));});
page.on("pageerror",e=>msgs.push("PAGEERROR "+e.message.slice(0,160)));
for(const r of ["/design/logofolio","/design/yamam","/art/metafour","/art/nft-exhibition","/design/rowaq-al-ordon","/art/zad"]){
  msgs.length=0;
  await page.goto(B+r,{waitUntil:"networkidle"});
  await page.waitForTimeout(1500);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await page.waitForTimeout(1500);
  console.log(r, "->", msgs.length?[...new Set(msgs)].slice(0,6):"clean");
}
await browser.close();

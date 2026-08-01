import { chromium } from "@playwright/test";
import fs from "fs";
const B="http://localhost:4744";
const src=fs.readFileSync("src/data/projects.ts","utf8");
const routes=[];
for(const c of src.split(/\n  \{\n/).slice(1)){
  const slug=(c.match(/slug: "([^"]+)"/)||[])[1];
  const kind=(c.match(/kind: "([^"]+)"/)||[])[1];
  const cat=(c.match(/category: "([^"]+)"/)||[])[1];
  if(slug&&kind==="case"&&cat) routes.push(`/${cat}/${slug}`);
}
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const page=await ctx.newPage();
let caps=[],errs=[];
page.on("console",m=>{const t=m.text(); if(t.startsWith("[display-cap]")) caps.push(t.slice(0,120)); else if(m.type()==="error") errs.push(t.slice(0,120));});
page.on("pageerror",e=>errs.push("PAGEERROR "+e.message.slice(0,120)));
for(const r of routes){
  caps=[];errs=[];
  await page.goto(B+r,{waitUntil:"networkidle"});
  await page.waitForTimeout(900);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await page.waitForTimeout(1200);
  const scroll=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
  if(caps.length||errs.length||scroll) console.log(r, scroll?"HSCROLL":"", errs.length?errs:"", caps.length?`caps=${caps.length}`:"" , ...caps.map(c=>"\n     "+c));
  else console.log(r,"ok");
}
await browser.close();

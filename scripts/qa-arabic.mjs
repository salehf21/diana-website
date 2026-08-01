/**
 * Arabic coverage audit. `node scripts/qa-arabic.mjs [baseURL]`
 *
 * Loads every route with Arabic selected and reports every string the reader
 * can actually see that is still Latin — not by reading the source, which
 * cannot tell which branch of a `<T>` renders, but by walking the rendered DOM
 * and taking only the text that is visible.
 *
 * Latin is not automatically a fault. Diana's name, MetaFour, client names,
 * software names, URLs, email addresses and years are supposed to stay Latin,
 * and a portfolio that "translated" them would be wrong. So the report
 * separates:
 *
 *   UNTRANSLATED — visible Latin prose with no Arabic anywhere in it, and not
 *                  on the allow-list. These are the bugs.
 *   ALLOWED      — proper nouns, numerals, addresses. Listed so the allow-list
 *                  itself can be reviewed rather than trusted.
 *   MIXED        — a single text node holding both scripts. Sometimes correct
 *                  (an Arabic sentence quoting a Latin client name), sometimes
 *                  the "tiny Arabic beside English" the client rejected, so
 *                  these are always printed for a human to judge.
 *
 * Also checks the document contract: lang, dir, the absence of any visible
 * English-branch element, and horizontal overflow in RTL.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://localhost:4631";
const OUT = "docs/qa-screens/arabic";
await mkdir(OUT, { recursive: true });

const ROUTES = [
  "/",
  "/design",
  "/art",
  "/about",
  "/contact",
  "/art/metafour",
  "/art/zad",
  "/art/it-grows-within",
  "/design/kitco-kettle-cooked",
  "/design/logofolio",
  "/design/rowaq-al-ordon",
  "/this-route-does-not-exist",
];

/**
 * Latin that is supposed to stay Latin. Proper nouns from Diana's own record,
 * plus the shapes that are never translated anywhere.
 */
const ALLOW = [
  /^[\s\d٠-٩·,./+()–—-]+$/, // numerals, dates, separators
  /@/, // email
  /^https?:|\.com|\.co|linkedin/i, // urls
  /^(EN|ع)$/,
  /^(GMT|AM|PM)/i,
  /Diana Habashneh|MetaFour|Habashneh|Diana$/,
  /^(Adobe|Figma|Arduino|Illustrator|Photoshop|InDesign|Blender|Unity)/i,
  /*
   * Client, project and person names. These are proper nouns off Diana's own
   * record and they are *supposed* to stay Latin — a portfolio that renders
   * "KITCO" as «كيتكو» has invented a brand's Arabic identity, which is not a
   * translator's call to make. Listed explicitly rather than pattern-matched on
   * capitalisation, so that adding a name is a deliberate act and an actual
   * untranslated sentence can never hide behind a capital letter.
   */
  /KITCO|Icekadenya|Horan's Eagle|Hadil's Makery|Experia|Fabrakat|Ajbal|HCAC|Ticketat|Club 442|Strings & Things|Oreo Geeks|Pencilz|Authorides|MIT Group/,
  /Aya Abu Ghazaleh|SalahEddin AlQawasmi|Zaid Abueisa/,
  /Diriyah Art Futures|Rum Planet Camp|Wadi Finan|FutureEverything|British Council|JARS|TechnoSketch|SheRises|STEAM|CNC|MFA|BVA/,
];

const AUDIT = () => {
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return false;
    return el.getClientRects().length > 0;
  };
  const ARABIC = /[؀-ۿݐ-ݿ]/;
  const LATIN = /[A-Za-z]{2,}/;

  const rows = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = (n.textContent ?? "").trim();
    if (text.length < 2) continue;
    const el = n.parentElement;
    if (!el) continue;
    if (el.closest(".sr-only") || el.closest("[data-split-sr]")) continue;
    if (el.closest("script, style, noscript")) continue;
    if (!visible(el)) continue;
    rows.push({
      text: text.slice(0, 110),
      arabic: ARABIC.test(text),
      latin: LATIN.test(text),
      tag: el.tagName,
      cls: String(el.className || "").slice(0, 40),
      lang: el.closest("[lang]")?.getAttribute("lang") ?? "",
    });
  }

  const root = document.documentElement;
  // Any element from the English branch that is actually painted.
  const leaked = [...document.querySelectorAll('[data-lang="en"]')].filter(visible).length;

  // Attributes a reader can hear or see but that a DOM text walk misses.
  const attrs = [];
  for (const el of document.querySelectorAll("[aria-label],[alt],[title],[placeholder]")) {
    for (const a of ["aria-label", "alt", "title", "placeholder"]) {
      const v = el.getAttribute(a);
      if (v && LATIN.test(v)) attrs.push(`${el.tagName}[${a}]="${v.slice(0, 70)}"`);
    }
  }

  return {
    lang: root.lang,
    dir: root.dir,
    locale: root.dataset.locale,
    overflow: root.scrollWidth - root.clientWidth,
    leaked,
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
    rows,
    attrs: [...new Set(attrs)].slice(0, 25),
  };
};

const allowed = (t) => ALLOW.some((re) => re.test(t));

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--enable-unsafe-swiftshader", "--in-process-gpu"],
});
process.on("exit", () => void browser.close().catch(() => undefined));

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => window.localStorage.setItem("diana-locale", "ar"));

const log = [];
const say = (l) => {
  log.push(l);
  console.log(l);
};

let untranslatedTotal = 0;

for (const route of ROUTES) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const res = await page.goto(BASE + route, { waitUntil: "load" }).catch(() => null);
  await page.waitForTimeout(2600);
  // Walk the page so lazy content mounts.
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += innerHeight * 0.9) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(400);

  const r = await page.evaluate(AUDIT);
  const untranslated = r.rows.filter((x) => x.latin && !x.arabic && !allowed(x.text));
  const mixed = r.rows.filter((x) => x.latin && x.arabic);
  untranslatedTotal += untranslated.length;

  const flags = [];
  if (r.dir !== "rtl") flags.push(`DIR=${r.dir}`);
  if (r.lang !== "ar") flags.push(`LANG=${r.lang}`);
  if (r.overflow > 0) flags.push(`OVERFLOW=${r.overflow}`);
  if (r.leaked) flags.push(`EN-BRANCH-VISIBLE=${r.leaked}`);
  if (untranslated.length) flags.push(`UNTRANSLATED=${untranslated.length}`);
  if (errors.length) flags.push(`ERRORS=${errors.length}`);

  say(
    `${route.padEnd(30)} ${res?.status() ?? "ERR"} dir=${r.dir} nodes=${r.rows.length}` +
      (flags.length ? `  ⚠ ${flags.join(" ")}` : "  ok"),
  );
  say(`   title: ${r.title}`);
  if (r.description) say(`   desc:  ${r.description.slice(0, 90)}`);
  for (const u of untranslated.slice(0, 14)) say(`   EN  ${u.tag}.${u.cls} :: ${u.text}`);
  for (const m of mixed.slice(0, 5)) say(`   MIX ${m.tag} :: ${m.text}`);
  for (const a of r.attrs.slice(0, 6)) say(`   ATTR ${a}`);
  if (errors.length) say(`   error: ${errors[0].slice(0, 140)}`);

  await writeFile(`${OUT}/ar${route.replace(/\//g, "-") || "-home"}.png`, await page.screenshot());
  await page.close();
}

await browser.close();
await writeFile(`${OUT}/report.txt`, log.join("\n") + "\n");
say(`\n${untranslatedTotal} untranslated visible string(s) — ${OUT}`);
process.exitCode = untranslatedTotal === 0 ? 0 : 1;

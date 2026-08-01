import { expect, test, type Page } from "@playwright/test";

import { collectErrors, gotoReady } from "./helpers";

/**
 * The paper stock (docs/EDITORIAL_SYSTEM.md §5).
 *
 * The texture is a full-viewport layer painted above the chrome, which makes it
 * the single most dangerous thing on the site: if it ever takes a pointer event
 * it breaks every link and every control at once, silently, on every page. So
 * the tests here are about inertness and reach, not about how it looks — the
 * look is measured by scripts/qa-editorial.mjs.
 */

const ROUTES = ["/", "/design", "/art", "/about", "/contact", "/art/metafour"];

/** Is the element at each link's own centre point the link itself? */
async function blockedLinks(page: Page): Promise<Array<{ href: string | null; top: string }>> {
  return page.evaluate(() => {
    const blocked: Array<{ href: string | null; top: string }> = [];
    // Header and footer too, not just main: the sheet is fixed over the chrome.
    for (const a of document.querySelectorAll("a, button")) {
      const first = a.getBoundingClientRect();
      if (first.width < 4 || first.height < 4) continue;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = a.getBoundingClientRect();
      // The skip link is parked off the top of the viewport until it takes
      // focus, so there is no point on screen to hit-test it at. Anything else
      // that cannot be brought into view is out of scope for this test too.
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
      const top = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      const ok = Boolean(top && (a === top || a.contains(top) || top.contains(a)));
      if (!ok) blocked.push({ href: a.getAttribute("href"), top: top?.tagName ?? "none" });
    }
    return blocked;
  });
}

test("the sheet is present on every page, inert, and reaches the whole viewport", async ({
  page,
}) => {
  for (const route of ROUTES) {
    await gotoReady(page, route);
    const sheet = page.locator(".paper-sheet");
    await expect(sheet, route).toHaveCount(1);
    await expect(sheet, route).toHaveCSS("pointer-events", "none");
    await expect(sheet, route).toHaveCSS("position", "fixed");

    const box = await sheet.boundingBox();
    const viewport = page.viewportSize()!;
    expect(box?.width, route).toBeGreaterThanOrEqual(viewport.width - 1);
    expect(box?.height, route).toBeGreaterThanOrEqual(viewport.height - 1);

    // It must never enter the accessibility tree or the tab order.
    await expect(sheet, route).toHaveAttribute("aria-hidden", "true");
  }
});

test("the sheet blocks nothing: every link and button stays hit-testable", async ({ page }) => {
  const errors = collectErrors(page);
  for (const route of ["/", "/about", "/contact"]) {
    await gotoReady(page, route);
    await page.waitForTimeout(600);
    expect(await blockedLinks(page), route).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test("both tiles load, and nothing else was added to carry the texture", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (r) => {
    if (/\/assets\/paper\//.test(r.url())) requested.push(r.url().split("/").pop()!);
  });
  await gotoReady(page, "/");
  await page.waitForTimeout(1500);

  // Exactly two tiles, and each fetched once however many surfaces use it —
  // the whole point of reusing two assets across every section.
  expect([...new Set(requested)].sort()).toEqual(["fiber-a.webp", "fiber-b.webp"]);

  const failed = await page.evaluate(async () => {
    const urls = ["/assets/paper/fiber-a.webp", "/assets/paper/fiber-b.webp"];
    const bad: string[] = [];
    for (const u of urls) {
      const res = await fetch(u);
      if (!res.ok) bad.push(`${u} → ${res.status}`);
      else {
        const size = Number(res.headers.get("content-length") ?? 0);
        // A texture heavy enough to delay first paint defeats the purpose.
        if (size > 260_000) bad.push(`${u} → ${size} bytes`);
      }
    }
    return bad;
  });
  expect(failed).toEqual([]);
});

test("scene surfaces carry the stock, and it sits under the type", async ({ page }) => {
  await gotoReady(page, "/");
  const layered = await page.evaluate(() => {
    const out: Array<{ scene: string; opacity: string; blend: string; z: string }> = [];
    for (const el of document.querySelectorAll("[data-bg]")) {
      const cs = getComputedStyle(el, "::after");
      out.push({
        scene: el.getAttribute("data-bg") ?? "",
        opacity: cs.opacity,
        blend: cs.mixBlendMode,
        z: cs.zIndex,
      });
    }
    return out;
  });
  expect(layered.length).toBeGreaterThan(2);
  for (const row of layered) {
    // Present but subliminal: the brief's ceiling is a visible-but-quiet stock,
    // and anything above ~0.2 reads as dirt rather than as paper.
    const o = Number(row.opacity);
    expect(o).toBeGreaterThan(0);
    expect(o).toBeLessThanOrEqual(0.2);
    expect(row.blend).toBe(row.scene === "dark" ? "soft-light" : "multiply");
    // Negative-z: above the section's own ground, beneath every word on it,
    // without the markup having to cooperate. A positive z-index here means
    // the stock is printing over type in any section that lacks a wrapper —
    // which is most of them, since half live in frozen components.
    expect(row.z).toBe("-1");
  }
});

test("no section prints stock over its own typography", async ({ page }) => {
  for (const route of ["/", "/design", "/about", "/contact", "/art/metafour"]) {
    await gotoReady(page, route);
    const over = await page.evaluate(() => {
      const bad: string[] = [];
      for (const section of document.querySelectorAll("[data-bg]")) {
        const z = Number(getComputedStyle(section, "::after").zIndex);
        if (z < 0) continue;
        // A non-negative layer only stays under the type if the section's text
        // is lifted above it. Anything text-bearing that is not is a fault.
        const text = [...section.querySelectorAll("h1,h2,h3,p,li,dd,dt,span")].filter(
          (el) => (el.textContent ?? "").trim().length > 2,
        );
        for (const el of text) {
          let lifted = false;
          for (let n: Element | null = el; n && n !== section; n = n.parentElement) {
            const cs = getComputedStyle(n);
            if (cs.position !== "static" && Number(cs.zIndex) >= z) {
              lifted = true;
              break;
            }
          }
          if (!lifted) {
            bad.push(`${section.getAttribute("aria-label") ?? section.tagName}: ${el.tagName}`);
            break;
          }
        }
      }
      return bad;
    });
    expect(over, route).toEqual([]);
  }
});

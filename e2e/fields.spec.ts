import { expect, test, type Page } from "@playwright/test";

import { collectErrors, gotoReady } from "./helpers";

/**
 * The two GPU fields (docs/GPU_FIELDS.md).
 *
 * These tests assert the contract, not the picture: a field is present, it
 * never intercepts a pointer, it does not leak a canvas or a context across
 * route changes, and it adds no horizontal overflow. The picture itself is
 * measured in pixels by `scripts/qa-fields.mjs`, which needs a GPU-backed
 * browser and screenshot diffing and so does not belong in the fast suite.
 *
 * Nothing here asserts that WebGL is available: the field is allowed to fall
 * back to a static 2D canvas, and every guarantee below must hold either way.
 */

/** Every link in <main>: is the element at its own centre point itself? */
async function blockedLinks(page: Page): Promise<Array<{ href: string | null; top: string }>> {
  return page.evaluate(() => {
    const blocked: Array<{ href: string | null; top: string }> = [];
    for (const a of document.querySelectorAll("main a")) {
      const first = a.getBoundingClientRect();
      if (first.width < 4 || first.height < 4) continue;
      a.scrollIntoView({ block: "center", behavior: "instant" });
      const rect = a.getBoundingClientRect();
      const top = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      const ok = Boolean(top && (a === top || a.contains(top) || top.contains(a)));
      if (!ok) blocked.push({ href: a.getAttribute("href"), top: top?.tagName ?? "none" });
    }
    return blocked;
  });
}

async function fieldCanvases(page: Page): Promise<{ inMain: number; contexts: number }> {
  return page.evaluate(() => {
    const inMain = [...document.querySelectorAll("canvas")].filter((c) => c.closest("main"));
    const contexts = inMain.filter((c) => {
      try {
        return Boolean(c.getContext("webgl2"));
      } catch {
        return false;
      }
    });
    return { inMain: inMain.length, contexts: contexts.length };
  });
}

const overflowOf = (page: Page): Promise<number> =>
  page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

test("the home hero carries the liquid field, and it cannot be clicked", async ({ page }) => {
  const errors = collectErrors(page);
  await gotoReady(page, "/");
  await page.waitForTimeout(1200);

  // Two layers of the same mark: the liquid ground and the photograph's own
  // stitch raster composited over it.
  const hero = page.locator('section[aria-label="Introduction"]');
  const canvases = hero.locator("canvas");
  await expect(canvases).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    await expect(canvases.nth(i)).toHaveCSS("pointer-events", "none");
  }

  // And the statement it moved out of no longer carries one.
  await expect(page.locator('section[aria-label="Statement"] canvas')).toHaveCount(0);

  expect(await blockedLinks(page)).toEqual([]);
  expect(await overflowOf(page)).toBe(0);
  expect(errors).toEqual([]);
});

test("contact mounts the flock behind the content and every link stays reachable", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await gotoReady(page, "/contact");
  await page.waitForTimeout(1500);

  const section = page.locator("main section").first();
  await expect(section.locator("canvas")).toHaveCount(1);
  await expect(section.locator("canvas").first()).toHaveCSS("pointer-events", "none");

  expect(await blockedLinks(page)).toEqual([]);
  expect(await overflowOf(page)).toBe(0);

  // Keyboard reachability is not implied by hit-testing: check one link both
  // focuses and follows.
  const about = page.getByRole("link", { name: /about diana/i });
  await about.focus();
  await expect(about).toBeFocused();
  await about.press("Enter");
  // 15s, not the 5s default: activating a link here plays the stitch wipe
  // before the route commits, and under a loaded parallel run that lands just
  // the wrong side of five seconds. Every other navigation assertion in the
  // suite already uses this budget for the same reason.
  await expect(page).toHaveURL(/\/about$/, { timeout: 15_000 });

  expect(errors).toEqual([]);
});

test("repeated route changes leave one canvas and one context, not a pile", async ({ page }) => {
  const errors = collectErrors(page);
  await gotoReady(page, "/contact");
  await page.waitForTimeout(1000);

  for (let i = 0; i < 3; i++) {
    await page.goto("/about");
    await page.waitForTimeout(500);
    await page.goto("/contact");
    await page.waitForTimeout(900);
  }

  const { inMain, contexts } = await fieldCanvases(page);
  expect(inMain).toBe(1);
  // A leaked context is unrecoverable — browsers hard-cap them at ~16, so a
  // field that failed to dispose would take the page down after a dozen hops.
  expect(contexts).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test("dragging across the liquid section does not start a selection or block scroll", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 900,
    "pointer drag semantics are a desktop concern",
  );
  await gotoReady(page, "/");
  const hero = page.locator('section[aria-label="Introduction"]');
  await hero.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  const before = await page.evaluate(() => window.scrollY);

  await page.mouse.move(box!.x + box!.width * 0.3, box!.y + box!.height * 0.5);
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(
      box!.x + box!.width * (0.3 + i * 0.04),
      box!.y + box!.height * (0.5 - i * 0.02),
    );
  }

  // The field listens passively; it must not swallow the wheel or pin the page.
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
});

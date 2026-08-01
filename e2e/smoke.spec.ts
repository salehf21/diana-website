import { expect, test } from "@playwright/test";

import { collectErrors, gotoReady } from "./helpers";

const ROUTES = [
  "/",
  "/design",
  "/art",
  "/art/metafour",
  "/art/zad",
  "/art/it-grows-within",
  "/art/all-that-pulse",
  "/design/bin-zaid",
  "/design/icekadenya",
  "/design/logofolio",
  "/about",
  "/contact",
];

for (const route of ROUTES) {
  test(`loads ${route} without console errors`, async ({ page }) => {
    const errors = collectErrors(page);
    await gotoReady(page, route);
    await page.waitForTimeout(600);
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("home journey: scroll to footer and back", async ({ page }) => {
  const errors = collectErrors(page);
  await gotoReady(page, "/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await expect(page.getByRole("heading", { name: "Let’s talk" })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await expect(page.getByRole("heading", { name: /Diana/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("route transition: home → case via chapter link", async ({ page }) => {
  await gotoReady(page, "/");
  await page.getByRole("link", { name: "view case" }).first().scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: "view case" }).first().click();
  await expect(page).toHaveURL(/\/art\/metafour/, { timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "MetaFour", exact: true })).toBeVisible({
    timeout: 10_000,
  });
});

test("categories separate: no design case is reachable under /art", async ({ page }) => {
  await gotoReady(page, "/design");
  const hrefs = await page.locator("a[href^='/design/']").evaluateAll((els) =>
    els.map((e) => (e as HTMLAnchorElement).getAttribute("href")),
  );
  expect(hrefs.length).toBeGreaterThan(10);
  expect(hrefs.every((h) => h?.startsWith("/design/"))).toBe(true);

  const res = await page.request.get("/art/bin-zaid", { maxRedirects: 0 });
  expect(res.status()).toBe(404);
});

test("packaging is two separate projects with separate assets", async ({ page }) => {
  /**
   * Sources used by the case *body* — excluding the "next project" card, which
   * is navigation to a deliberately different project and is labelled as such.
   */
  const caseSources = async (): Promise<string[]> =>
    page.locator("main img").evaluateAll((els) =>
      els
        .filter((el) => !el.closest("section[aria-label='Next project']"))
        .map((el) => (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src),
    );

  await gotoReady(page, "/design/bin-zaid");
  const binZaid = await caseSources();
  expect(binZaid.length).toBeGreaterThan(0);
  // Nothing from the ice-cream client may appear on the coffee case.
  expect(binZaid.some((s) => s.includes("ice-cream"))).toBe(false);
  expect(binZaid.some((s) => s.includes("ben-zaid") || s.includes("asset-4"))).toBe(true);

  await gotoReady(page, "/design/icekadenya");
  const ice = await caseSources();
  expect(ice.length).toBeGreaterThan(0);
  expect(ice.some((s) => s.includes("ben-zaid"))).toBe(false);
  expect(ice.some((s) => s.includes("ice-cream"))).toBe(true);
});

test("old /work URLs still resolve", async ({ page }) => {
  for (const [from, to] of [
    ["/work", "/design"],
    ["/work/zad", "/art/zad"],
    ["/work/ackd", "/design/ackd-consult"],
  ] as const) {
    const res = await page.request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe(to);
  }
});

import { expect, test } from "@playwright/test";

import { casesIn, hrefOf } from "../src/data/projects";

import { collectErrors, gotoReady } from "./helpers";

/**
 * Every project is reachable, and the two categories stay separate.
 *
 * The composition of the category pages was rebuilt — the ledger, the field of
 * single pieces, the header band. A recomposition that quietly drops a project,
 * or points two rows at the same case, is invisible on screen and fatal to a
 * portfolio, so this walks the links themselves rather than trusting the count
 * printed above them.
 */

const CATEGORIES = ["design", "art"] as const;

test.describe.configure({ mode: "parallel" });

for (const category of CATEGORIES) {
  test(`${category}: every case link resolves to its own page`, async ({ page }) => {
    const errors = collectErrors(page);
    await gotoReady(page, `/${category}`);

    const hrefs = await page.evaluate(
      (cat) =>
        [
          ...new Set(
            [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")]
              .map((a) => a.getAttribute("href") ?? "")
              .filter((h) => h.startsWith(`/${cat}/`)),
          ),
        ].sort(),
      category,
    );

    // A category page with no case links is a broken page, not a passing test.
    expect(hrefs.length, `${category} exposes case links`).toBeGreaterThan(3);

    const seenTitles = new Set<string>();
    for (const href of hrefs) {
      const res = await page.goto(href);
      expect(res?.status(), href).toBe(200);
      const h1 = page.locator("h1").first();
      await expect(h1, href).toBeVisible();
      const title = (await h1.innerText()).trim();
      expect(title.length, `${href} has a title`).toBeGreaterThan(0);
      // Two rows pointing at the same case would show up here as a repeat.
      expect(seenTitles.has(title), `${href} duplicates "${title}"`).toBe(false);
      seenTitles.add(title);
    }

    expect(errors).toEqual([]);
  });
}

test("a category page links every case the data says it has — no more, no fewer", async ({
  page,
}) => {
  for (const category of CATEGORIES) {
    // Compared against the data rather than against the count printed on the
    // page: if the recomposition dropped a row *and* the printed count came
    // from the same filtered array, page-versus-page would agree and both
    // would be wrong.
    const expected = casesIn(category).map((p) => hrefOf(p)).sort();
    await gotoReady(page, `/${category}`);
    const found = await page.evaluate(
      (cat) =>
        [
          ...new Set(
            [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")]
              .map((a) => a.getAttribute("href") ?? "")
              .filter((h) => h.startsWith(`/${cat}/`)),
          ),
        ].sort(),
      category,
    );
    expect(found, `/${category} case links`).toEqual(expected);
  }
});

test("category pages do not link into each other's work", async ({ page }) => {
  for (const category of CATEGORIES) {
    const other = category === "design" ? "art" : "design";
    await gotoReady(page, `/${category}`);
    const leaked = await page.evaluate(
      (o) =>
        [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")]
          .map((a) => a.getAttribute("href") ?? "")
          // The nav and footer link to the other category's index; a link to a
          // case *inside* it is the leak worth catching.
          .filter((h) => h.startsWith(`/${o}/`)),
      other,
    );
    expect(leaked, `${category} leaks into /${other}`).toEqual([]);
  }
});

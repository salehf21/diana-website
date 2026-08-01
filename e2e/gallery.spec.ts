import { expect, test, type Page } from "@playwright/test";

import { collectErrors, gotoReady } from "./helpers";

/**
 * The project rail.
 *
 * The scene is a diagonal: cards enter from the bottom-right, travel left, and
 * rise as they go. None of that is verifiable by looking at the markup, so
 * everything here is measured geometry sampled at real scroll positions —
 * does it pin, does it travel, does it rise *while* it travels, does the last
 * card actually arrive before the pin releases, and does reversing put it back.
 *
 * The other half is the contract that survived the rebuild: every card is one
 * size, every card opens its own project, and nothing is painted over one.
 */

const CATEGORIES = ["/design", "/art"] as const;
const GALLERY = "section[aria-label*='selected work']";
const RAIL = `${GALLERY} [data-rail]`;

/** Pinning is a desktop behaviour; below 1024 the rail is a native scroller. */
const isNarrow = (viewport: { width: number } | null) => (viewport?.width ?? 0) < 1024;

/** For every card on screen, does a hit-test at its centre land on the card? */
async function coveredCards(page: Page): Promise<string[]> {
  return page.locator(`${GALLERY} a[href]`).evaluateAll((els) =>
    els
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          r.right > 0 &&
          r.left < window.innerWidth &&
          r.bottom > 0 &&
          r.top < window.innerHeight
        );
      })
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const x = Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1);
        const y = Math.min(Math.max(r.top + r.height / 2, 1), window.innerHeight - 1);
        const hit = document.elementFromPoint(x, y);
        return hit !== null && hit !== el && !el.contains(hit);
      })
      .map((el) => (el as HTMLAnchorElement).getAttribute("href") ?? "?"),
  );
}

for (const category of CATEGORIES) {
  test(`${category}: every card has its own destination`, async ({ page }) => {
    const errors = collectErrors(page);
    await gotoReady(page, category);

    const hrefs = await page
      .locator(`${GALLERY} a[href]`)
      .evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).getAttribute("href") ?? ""));

    expect(hrefs.length).toBeGreaterThan(3);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs.every((h) => h.startsWith(category + "/"))).toBe(true);
    expect(errors).toEqual([]);
  });

  test(`${category}: every card is exactly the same size and ratio`, async ({ page }) => {
    await gotoReady(page, category);
    const frames = await page.locator(`${GALLERY} a[href] figure`).evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      }),
    );
    expect(frames.length).toBeGreaterThan(3);

    // One size. Not "similar" — the same, to within a sub-pixel rounding.
    const widths = new Set(frames.map((f) => f.w));
    const heights = new Set(frames.map((f) => f.h));
    expect([...widths], "one card width").toHaveLength(1);
    expect([...heights], "one card height").toHaveLength(1);

    // And that size is the 4:5 portrait frame.
    expect(frames[0].w / frames[0].h).toBeCloseTo(0.8, 2);

    // The pictures fill it by cropping, never by stretching.
    const fits = await page
      .locator(`${GALLERY} a[href] img`)
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).objectFit));
    expect(new Set(fits)).toEqual(new Set(["cover"]));
  });

  test(`${category}: nothing is painted over a card, at either end of the rail`, async ({
    page,
  }) => {
    await gotoReady(page, category);
    expect(await coveredCards(page)).toEqual([]);

    await page.evaluate((sel) => {
      const section = document.querySelector(sel) as HTMLElement;
      const scroller = section.querySelector<HTMLElement>("[style*='overscroll']");
      if (scroller && scroller.scrollWidth > scroller.clientWidth) {
        scroller.scrollLeft = scroller.scrollWidth;
      } else {
        const spacer = (section.closest(".pin-spacer") as HTMLElement | null) ?? section;
        window.scrollTo(0, spacer.offsetTop + window.innerHeight * 2);
      }
    }, GALLERY);
    await page.waitForTimeout(1200);
    expect(await coveredCards(page)).toEqual([]);
  });

  test(`${category}: a card opens its own project, and back returns here`, async ({ page }) => {
    await gotoReady(page, category);
    const first = page.locator(`${GALLERY} a[href]`).first();
    const href = await first.getAttribute("href");

    await first.click({ force: true });
    await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 15_000 });

    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${category}$`), { timeout: 15_000 });
  });

  test(`${category}: keyboard reaches a card and Enter navigates`, async ({ page }) => {
    await gotoReady(page, category);
    const first = page.locator(`${GALLERY} a[href]`).first();
    const href = await first.getAttribute("href");
    await first.focus();
    await expect(first).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 15_000 });
  });
}

test("the rail pins, travels on a rising diagonal, and releases", async ({ page, viewport }) => {
  test.skip(isNarrow(viewport), "swipe mode below 1024px");
  await gotoReady(page, "/design");

  const geometry = await page.evaluate((sel) => {
    const section = document.querySelector(sel) as HTMLElement;
    const spacer = section.closest(".pin-spacer") as HTMLElement | null;
    const host = spacer ?? section;
    return {
      start: host.offsetTop,
      travel: spacer ? spacer.offsetHeight - window.innerHeight : 0,
    };
  }, GALLERY);

  expect(geometry.travel, "the scene consumes real scroll").toBeGreaterThan(800);

  const sample = async (y: number) => {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(700);
    return page.evaluate(
      ({ sel, railSel }) => {
        const section = document.querySelector(sel) as HTMLElement;
        const rail = document.querySelector(railSel) as HTMLElement;
        const cards = [...section.querySelectorAll("a[href]")].map((el) => {
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) };
        });
        const r = rail.getBoundingClientRect();
        return {
          top: Math.round(section.getBoundingClientRect().top),
          x: Math.round(r.left),
          y: Math.round(r.top),
          cards,
        };
      },
      { sel: GALLERY, railSel: RAIL },
    );
  };

  const before = await sample(Math.max(0, geometry.start - 300));
  const quarter = await sample(geometry.start + geometry.travel * 0.25);
  const mid = await sample(geometry.start + geometry.travel * 0.5);
  const end = await sample(geometry.start + geometry.travel - 4);
  const after = await sample(geometry.start + geometry.travel + 900);

  // Not yet pinned, then held at the top through the whole scene.
  expect(before.top).toBeGreaterThan(0);
  expect(Math.abs(quarter.top)).toBeLessThan(6);
  expect(Math.abs(mid.top)).toBeLessThan(6);

  // Travels left, monotonically.
  expect(mid.x).toBeLessThan(quarter.x - 100);
  expect(end.x).toBeLessThan(mid.x - 100);

  // And rises while it does — the diagonal. Both must be true at once, which
  // is the thing a horizontal-only carousel would fail.
  expect(mid.y, "rail rises between quarter and mid").toBeLessThan(quarter.y - 40);
  expect(end.y, "rail rises between mid and end").toBeLessThan(mid.y - 40);

  // Horizontal movement stays dominant: the rail must travel further sideways
  // than it rises, or this is a vertical carousel on a slant.
  const dx = Math.abs(end.x - quarter.x);
  const dy = Math.abs(end.y - quarter.y);
  expect(dx / dy, "horizontal dominance").toBeGreaterThan(1.2);

  // The last card is fully on screen before the pin lets go.
  const last = end.cards[end.cards.length - 1];
  expect(last.x, "last card's start edge is on screen").toBeGreaterThan(-1);
  expect(last.x + last.w, "last card's end edge is on screen").toBeLessThanOrEqual(
    (viewport?.width ?? 1440) + 1,
  );

  // Released: the section scrolls away like any other.
  expect(after.top).toBeLessThan(0);

  // Reversing returns the rail to where it was, without a jump.
  const backAgain = await sample(geometry.start + geometry.travel * 0.25);
  expect(Math.abs(backAgain.x - quarter.x)).toBeLessThan(90);
  expect(Math.abs(backAgain.y - quarter.y)).toBeLessThan(90);

  // Exactly one pin — more would mean the effect was built twice.
  expect(await page.locator(".pin-spacer").count()).toBe(1);
});

test("cards enter from the lower end of the frame and leave from the upper", async ({
  page,
  viewport,
}) => {
  test.skip(isNarrow(viewport), "swipe mode below 1024px");
  await gotoReady(page, "/design");

  const geometry = await page.evaluate((sel) => {
    const section = document.querySelector(sel) as HTMLElement;
    const spacer = section.closest(".pin-spacer") as HTMLElement | null;
    return {
      start: (spacer ?? section).offsetTop,
      travel: spacer ? spacer.offsetHeight - window.innerHeight : 0,
    };
  }, GALLERY);

  // Track one card — the last one, which is on screen at the end — across the
  // scene, and confirm it arrives low and to the right of where it settles.
  const at = async (fraction: number) => {
    await page.evaluate((y) => window.scrollTo(0, y), geometry.start + geometry.travel * fraction);
    await page.waitForTimeout(700);
    return page.evaluate((sel) => {
      const cards = [...document.querySelectorAll(`${sel} a[href]`)];
      const el = cards[cards.length - 1];
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left), y: Math.round(r.top) };
    }, GALLERY);
  };

  const early = await at(0.15);
  const late = await at(0.98);

  expect(early.x, "arrives from the right").toBeGreaterThan(late.x);
  expect(early.y, "arrives from below").toBeGreaterThan(late.y);
});

test("wheel scrolling drives the rail", async ({ page, viewport }) => {
  test.skip(isNarrow(viewport), "swipe mode below 1024px");
  await gotoReady(page, "/design");

  const railX = () =>
    page.evaluate((sel) => Math.round(document.querySelector(sel)!.getBoundingClientRect().left), RAIL);

  const start = await railX();
  await page.mouse.move(700, 450);
  for (let i = 0; i < 18; i++) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(900);
  expect(await railX()).toBeLessThan(start - 300);
});

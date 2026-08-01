import { expect, test } from "@playwright/test";

import { gotoReady } from "./helpers";

/**
 * The loop must never show a gap, a seam, or a restart. Instead of eyeballing
 * it, we assert the invariant that makes those impossible: the row is always
 * at least as wide as its viewport plus one period, and the transform stays
 * inside one period for the whole run.
 */
// Three full periods of sampling, on a page that now also runs the hero's
// WebGL field above the loop. Comfortably inside 60s alone; not when the whole
// suite is competing for the same cores.
test.slow();
test("client loop: two rows, opposite directions, no gap over three cycles", async ({ page }) => {
  await gotoReady(page, "/");

  const strip = page.getByRole("region", { name: /clients, partners and institutions/i });
  await strip.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);

  const rows = strip.locator("[role='group']");
  expect(await rows.count()).toBe(2);

  const measure = async (i: number) =>
    rows.nth(i).evaluate((el) => {
      const row = el.firstElementChild as HTMLElement;
      const group = row.firstElementChild as HTMLElement;
      const period = group.offsetWidth;
      const matrix = new DOMMatrixReadOnly(getComputedStyle(row).transform);
      return {
        period,
        x: matrix.m41,
        rowWidth: row.scrollWidth,
        viewport: el.clientWidth,
        wrapped: row.children.length,
      };
    });

  const samples: Array<Awaited<ReturnType<typeof measure>>[]> = [];
  const first = [await measure(0), await measure(1)];

  // Three full periods of the slower row, sampled densely.
  const cycleMs = (first[0].period / 34) * 1000;
  const totalMs = Math.min(cycleMs * 3, 20_000);
  const step = 220;
  for (let t = 0; t < totalMs; t += step) {
    await page.waitForTimeout(step);
    samples.push([await measure(0), await measure(1)]);
  }

  for (const pair of samples) {
    for (const m of pair) {
      // Never short of the right edge: covered width from the current offset
      // must still exceed the viewport.
      expect(m.rowWidth + m.x).toBeGreaterThanOrEqual(m.viewport);
      // Offset stays inside exactly one period — that is what makes the wrap
      // invisible; a jump outside it would be the visible restart.
      expect(m.x).toBeLessThanOrEqual(1);
      expect(m.x).toBeGreaterThanOrEqual(-m.period - 1);
      expect(m.wrapped).toBeGreaterThan(1);
    }
  }

  // Opposite directions: over the run the two rows moved opposite ways.
  const deltas = [0, 1].map((i) => {
    const xs = samples.map((s) => s[i].x);
    let signed = 0;
    for (let k = 1; k < xs.length; k++) {
      const d = xs[k] - xs[k - 1];
      // Ignore the wrap frame.
      if (Math.abs(d) < first[i].period / 2) signed += d;
    }
    return signed;
  });
  expect(Math.sign(deltas[0])).not.toBe(Math.sign(deltas[1]));
});

test("client loop: logos never wrap onto a second line", async ({ page }) => {
  await gotoReady(page, "/");
  const strip = page.getByRole("region", { name: /clients, partners and institutions/i });
  await strip.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const rowsAreSingleLine = await strip.locator("[role='group']").evaluateAll((els) =>
    els.every((el) => {
      const items = Array.from(el.querySelectorAll("img"));
      if (items.length === 0) return false;
      const tops = new Set(items.map((i) => Math.round(i.getBoundingClientRect().top / 12)));
      return tops.size <= 2; // optical heights differ, baselines do not
    }),
  );
  expect(rowsAreSingleLine).toBe(true);
});

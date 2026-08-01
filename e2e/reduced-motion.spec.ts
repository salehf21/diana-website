import { expect, test } from "@playwright/test";

import { collectErrors, gotoReady } from "./helpers";

test("reduced motion: fast loader, no autoplaying video, content parity", async ({ page }) => {
  const errors = collectErrors(page);
  const start = Date.now();
  await gotoReady(page, "/");
  expect(Date.now() - start).toBeLessThan(8_000);

  // Full content parity: chapters + footer reachable.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole("heading", { name: "Let’s talk" })).toBeVisible();

  // No video plays anywhere on the home page.
  const playing = await page.evaluate(() =>
    [...document.querySelectorAll("video")].filter((v) => !v.paused).length,
  );
  expect(playing).toBe(0);
  expect(errors).toEqual([]);
});

test("reduced motion: both GPU fields render statically, with no WebGL context", async ({
  page,
}) => {
  const errors = collectErrors(page);

  await gotoReady(page, "/");
  await page.waitForTimeout(1200);
  // The hero's two layers are still there — reduced motion means a still image
  // of the same composition, not a blank section.
  await expect(page.locator('section[aria-label="Introduction"] canvas')).toHaveCount(2);

  await gotoReady(page, "/contact");
  await page.waitForTimeout(1200);
  const section = page.locator("main section").first();
  await expect(section.locator("canvas")).toHaveCount(1);

  // No simulation is allowed to be running: the fallback painters use 2D, and
  // a canvas that has ever had a 2D context cannot return a WebGL one.
  const live = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLCanvasElement>("main canvas")].filter((c) => {
        try {
          return Boolean(c.getContext("webgl2"));
        } catch {
          return false;
        }
      }).length,
  );
  expect(live).toBe(0);
  expect(errors).toEqual([]);
});

test("reduced motion: zad case video stays poster-first with controls", async ({ page }) => {
  await gotoReady(page, "/art/zad");
  const video = page.locator("video").first();
  await video.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.controls)).toBe(true);
});

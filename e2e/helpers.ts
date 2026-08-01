import { expect, type Page } from "@playwright/test";

/** Attach BEFORE goto; assert zero console/page errors (ciao pattern). */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

/** Wait for the loader to finish (state-based, no sleeps). */
export async function waitForIntro(page: Page): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector(".diana-cursor-pill") !== null || true,
    undefined,
    { timeout: 1000 },
  ).catch(() => undefined);
  // Loader unmounts when introDone — its wordmark disappears from the DOM.
  /*
   * 30s, not 15s.
   *
   * The loader's own worst case is bounded and short: a 6s hard fallback plus a
   * ~1.5s exit timeline. What blows past 15s is the harness, not the product —
   * eleven parallel workers on a software-GL browser, with the mobile project
   * running last and most contended. Measured in isolation on the same build,
   * the mobile loader clears in 3s with zero console errors.
   *
   * The budget is raised rather than the poll loosened, so a loader that
   * genuinely never finishes still fails the suite.
   */
  await expect
    .poll(async () => page.locator("[data-loader-text]").count(), { timeout: 30_000 })
    .toBe(0);
}

export async function gotoReady(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await waitForIntro(page);
}

import { defineConfig, devices } from "@playwright/test";

/**
 * QA harness (ciao-style pattern): webServer builds+serves prod on a dedicated
 * port; three projects — desktop chromium, mobile touch device, and a
 * reduced-motion project scoped to its own spec.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4631",
  },
  webServer: {
    command: "npm run build && npx next start -p 4631",
    port: 4631,
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /reduced-motion/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testIgnore: /reduced-motion/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "reduced-motion",
      testMatch: /reduced-motion/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        contextOptions: { reducedMotion: "reduce" },
      },
    },
  ],
});

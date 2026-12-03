import { defineConfig, devices } from "@playwright/test";

/**
 * Runs the browser specs that need no stand-ins against a deployed site:
 *   LIVE_URL=https://tinchlik.vercel.app npm run test:live
 * Ko‘ngildosh and the cloud backup are left out because they talk to the local mocks.
 */

const LIVE_URL = process.env.LIVE_URL || "https://tinchlik.vercel.app";

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: /(smoke|navigation|breathing|sounds|reading|journal)\.spec\.ts/,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 1,
  reporter: "list",
  use: { baseURL: LIVE_URL, trace: "off", colorScheme: "dark", locale: "uz-UZ" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
      testMatch: /(smoke|navigation|journal)\.spec\.ts/,
    },
  ],
});

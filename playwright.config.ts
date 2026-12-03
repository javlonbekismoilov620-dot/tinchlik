import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against a production build with two local stand-ins:
 *   tests/mock-anthropic.mjs  (Claude Messages API, port 4010)
 *   tests/mock-supabase.mjs   (Supabase Auth + journal_vaults table, port 4020)
 * No real API key or Supabase project is used.
 */

const PORT = Number(process.env.E2E_PORT || 3300);
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: BASE_URL,
    trace: "off",
    colorScheme: "dark",
    locale: "uz-UZ",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
      testMatch: /(smoke|navigation|journal)\.spec\.ts/,
    },
  ],
  webServer: [
    { command: "node tests/mock-anthropic.mjs 4010", port: 4010, reuseExistingServer: !process.env.CI },
    { command: "node tests/mock-supabase.mjs 4020", port: 4020, reuseExistingServer: !process.env.CI },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: BASE_URL,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
      env: {
        ANTHROPIC_API_KEY: "test-key",
        ANTHROPIC_BASE_URL: "http://localhost:4010",
        NEXT_PUBLIC_SUPABASE_URL: "http://localhost:4020",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "mock-anon-key",
        NEXT_PUBLIC_SITE_URL: "https://sukun.example",
      },
    },
  ],
});

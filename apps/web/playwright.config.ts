import { defineConfig, devices } from "@playwright/test";

// E2E_BASE_URL points the suite at an already running site (for example a
// deployment). Without it, the suite starts the production build locally,
// so run `pnpm build` first.
const externalBaseUrl = process.env.E2E_BASE_URL;
const port = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${port}`,
    timezoneId: "Asia/Singapore",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: {
        ...devices["iPhone 13"],
        defaultBrowserType: "chromium",
      },
    },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: `pnpm start --port ${port}`,
        url: `http://localhost:${port}/en`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});

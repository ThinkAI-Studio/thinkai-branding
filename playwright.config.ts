import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT || "3005";
const localExecutablePath = [
  process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  "/usr/bin/google-chrome",
  "/opt/helium-browser-bin/helium",
  "/opt/brave-origin-bin/brave",
].find((p): p is string => Boolean(p && fs.existsSync(p)));

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  timeout: process.env.CI ? 60_000 : 30_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : 3,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
    launchOptions: process.env.CI || !localExecutablePath ? undefined : { executablePath: localExecutablePath },
  },
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      ADMIN_API_TOKEN: process.env.ADMIN_API_TOKEN || "e2e-test-admin-token",
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], browserName: "chromium" } },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
});

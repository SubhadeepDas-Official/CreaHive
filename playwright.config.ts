/** Browser checks for public pages and the signed-in brand/creator path. */
import { existsSync } from "node:fs"
import { loadEnvFile } from "node:process"
import { resolve } from "node:path"
import { defineConfig, devices } from "@playwright/test"

const envFile = resolve(process.cwd(), ".env.local")
if (existsSync(envFile)) loadEnvFile(envFile)

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000"

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    {
      name: "phone",
      testIgnore: /core-flow\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 } },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npm run dev -- --port 3000",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})

import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3100);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    // Los 3 dispositivos de la decisión 63: Android, iPhone (motor de Safari) y PC 1920×1080.
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
    { name: "pc", use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `bun run start --port ${port}`, port, reuseExistingServer: !process.env.CI, timeout: 120_000 },
});

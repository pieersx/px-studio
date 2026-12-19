import { createHash } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

// Puerto según la carpeta (base + 0..99): cada worktree levanta y reutiliza su propio servidor, nunca el de otra
// copia del repo que esté corriendo pruebas a la vez (retro del #25). PORT lo fija a mano.
export const puertoDeLaCarpeta = (base: number) => base + (createHash("sha1").update(process.cwd()).digest().readUInt16BE(0) % 100);

const port = Number(process.env.PORT ?? puertoDeLaCarpeta(3100));

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  // actionTimeout: un toque que no llega falla solo y con su registro («… intercepts pointer events»), no como un
  // «Test timeout» mudo que obliga a abrir la traza (retro del #25).
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${port}`, trace: "retain-on-failure", actionTimeout: 10_000 },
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

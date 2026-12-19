import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Para iterar una prueba sin build: usa `next dev` en el puerto 3200 (lo levanta si no está corriendo).
// Uso: bun run e2e:dev <archivo> --project=pc. Lo completo (con build) sigue siendo bun run verificar.
const port = 3200;

export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: `http://localhost:${port}` },
  webServer: { command: `bun run dev --port ${port}`, port, reuseExistingServer: true, timeout: 120_000 },
});

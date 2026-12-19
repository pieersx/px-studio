import { defineConfig } from "@playwright/test";
import base, { puertoDeLaCarpeta } from "./playwright.config";

// Para iterar una prueba sin build: usa `next dev` en un puerto propio de esta carpeta (lo levanta si no está corriendo).
// Uso: bun run e2e:dev <archivo> --project=pc. Lo completo (con build) sigue siendo bun run verificar.
const port = puertoDeLaCarpeta(4100);

export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: `http://localhost:${port}` },
  webServer: { command: `bun run dev --port ${port}`, port, reuseExistingServer: true, timeout: 120_000 },
});

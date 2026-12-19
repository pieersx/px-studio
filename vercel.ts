import type { VercelConfig } from "@vercel/config/v1";

// Todo con Bun (ADR 0006): Vercel instala con Bun al ver bun.lock, y con bunVersion las funciones
// de Next (y el renderizado bajo demanda) corren sobre el runtime de Bun en lugar de Node.
export const config: VercelConfig = {
  framework: "nextjs",
  bunVersion: "1.x",
  installCommand: "bun install --frozen-lockfile",
  buildCommand: "bun run build",
};

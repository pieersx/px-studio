import type { VercelConfig } from "@vercel/config/v1";

// Todo con Bun (ADR 0006). Vercel trae un Bun más viejo (1.3) que no lee el bun.lock de Bun 1.5:
// la instalación y el build corren con la misma versión que packageManager, vía bunx.
// bunVersion: las funciones de Next (y el renderizado bajo demanda) corren sobre Bun en lugar de Node.
const bun = "bunx bun@1.5.0";

export const config: VercelConfig = {
  framework: "nextjs",
  bunVersion: "1.x",
  installCommand: `${bun} install --frozen-lockfile`,
  buildCommand: `${bun} run build`,
};

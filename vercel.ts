import type { VercelConfig } from "@vercel/config/v1";

// Todo con Bun (ADR 0006). Vercel trae un Bun más viejo (1.3) que no lee el bun.lock de Bun 1.5:
// la instalación y el build corren con la versión de packageManager, vía bunx. Vercel exige valores
// literales en estas propiedades: al subir Bun, cambia la versión aquí y en package.json.
// bunVersion: las funciones de Next (y el renderizado bajo demanda) corren sobre Bun en lugar de Node.
export const config: VercelConfig = {
  framework: "nextjs",
  bunVersion: "1.x",
  installCommand: "bunx bun@1.5.0 install --frozen-lockfile",
  buildCommand: "bunx bun@1.5.0 run build",
};

# Todo con Bun: herramientas, pruebas y runtime de producción

Desde el 18 de diciembre de 2026, Bun 1.5 reemplaza a pnpm, ESLint (como ejecutor), `tsc` y Prettier: `bun install` instala los paquetes, `bun lint` corre la misma config de ESLint (`eslint.config.mjs`, con las reglas de Next, React Hooks y jsx-a11y), `bun check` revisa los tipos como TypeScript 7.1 y `bun fmt` formatea igual que Prettier. Los scripts propios (`scripts/*.mjs`) corren con `bun`.

Ni Node ni pnpm quedan en el flujo. `next dev`, `build` y `start`, el ejecutor de Playwright y Lighthouse corren con `bun --bun`, y en Vercel las funciones de Next usan el runtime de Bun (`bunVersion` en `vercel.ts`), así las e2e prueban el mismo runtime que producción. Las reglas de negocio sin pantalla (el dinero y los Cupos de `cuentas.ts`) se prueban con `bun test` en milisegundos; lo que se ve lo siguen probando las e2e.

Medido en esta máquina (Windows, mismo código):

| Paso | Antes (pnpm, ESLint, tsc) | Con Bun |
|---|---|---|
| Instalar (caché caliente) | 11,8 s | 11,9 s (`linker = "isolated"` + `backend = "hardlink"`; sin ellos, unos 41 s) |
| Lint | 7,4 s | 0,8 s |
| Tipos (con `next typegen`) | 5,9 s | 0,9 s |
| Build | ≈10 s | ≈10 s (lo hace Turbopack; el runtime no cambia nada) |
| E2E android + pc | ≈68 s | ≈52–60 s |

## Consecuencias

- La CI usa `oven-sh/setup-bun` con la versión de `packageManager`, sin `setup-node`, y corre cinco trabajos en paralelo: `revisar` (formato, `bun test`, lint, tipos y documentos, en segundos), uno de e2e por dispositivo (android, iphone, pc; solo el de iPhone instala WebKit) y `lighthouse`. Cada uno compila su propio build, porque con la caché de `.next/cache` tarda segundos; también se guardan en caché los paquetes de Bun y los navegadores de Playwright.
- `bun fmt --check` bloquea la CI y el hook `pre-commit`. Markdown y las plantillas HTML de los PDF quedan fuera (`.prettierignore`). Todo el repo usa finales de línea LF (`.gitattributes`).
- `eslint`, `eslint-config-next` y `typescript` siguen en `devDependencies`: `bun lint` carga los plugins desde `node_modules`, y `next build` revisa los tipos con el paquete `typescript` (5). Por eso hay dos revisiones de tipos: `bun check` (como TypeScript 7.1) en lint y CI, y la de `next build` (5); un error que solo vea una de las dos se arregla igual.
- Lighthouse corre con el CLI de Lighthouse CI (`bunx --bun @lhci/cli`, Lighthouse 13), no con la action de treosh, que trae su propio Node. Medido en la discoteca, servir con Bun o con Node da el mismo puntaje (0,95–1). Las actions de GitHub que quedan (`checkout`, `cache`, `setup-bun`) corren sobre el Node del propio GitHub: eso no es del proyecto.
- La preparación de Bun y el build con caché viven en actions locales (`.github/actions/preparar-bun` y `build-con-cache`), para que todos los trabajos usen la misma versión y las mismas cachés.
- Si una función de Next falla sobre Bun en Vercel, la salida es quitar `bunVersion` de `vercel.ts`: vuelve a Node sin tocar el código.
- Para los Clientes (ADR 0002), un repo con Bun pide instalar Bun para trabajar en él. Se adopta en sus proyectos después de probarlo aquí.
- No se reescribe nada en Rust ni en Go (ADR 0004): la velocidad viene de herramientas ya escritas en Rust o Zig, no de cambiar el lenguaje del código.

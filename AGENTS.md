# PX Studio

- Antes de cambiar una demo: [`docs/decisiones.md`](docs/decisiones.md), las decisiones vigentes (una posterior reemplaza a una anterior).
- Al nombrar algo en código o en la interfaz: [`GLOSSARY.md`](GLOSSARY.md).
- Al agregar una foto, fuente o ícono de terceros: [`CREDITOS.md`](CREDITOS.md).
- Para comprobar un cambio: `bun run verificar` (antes de un commit basta `bun fmt` para dejar el formato); pruebas unitarias (reglas de negocio sin pantalla): `bun test`; iterar una prueba e2e sin build: `bun run e2e:dev <archivo> --project=pc`; Lighthouse en celular: `bun run lh`; capturas en cada dispositivo y a 360 px: `bun run capturas`; vistas previas de los Eventos tras cambiar un flyer: `bun run og`; capturas de la portada tras cambiar una demo: `bun run capturas:portada <demo>`; vistas previas de la portada, la pollería y la barbería: `bun run og:paginas`; PDFs formales para un Cliente (contrato y hoja de aceptación): `bun run documentos <datos.json>` (ver `docs/negocio/documentos/`).

En Windows, WebKit no corre (le faltan librerías del sistema): la prueba de iPhone solo funciona en la CI y `bun run capturas` falla al llegar a iPhone, con las demás ya guardadas; en esta máquina se prueba con `--project=android --project=pc`. `bun run typecheck` genera antes los tipos de rutas de Next (`next typegen`): sin ellos `LayoutProps` no existe en un checkout limpio.

## Agent skills

### Issue tracker

GitHub Issues de pieersx/px-studio, con `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Las 5 etiquetas por defecto (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md`, `docs/adr/` y `docs/decisiones.md` en la raíz. See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

// Capturas de una demo para la portada de PX Studio (public/home), sacadas de la demo real (decisión 72).
// Uso: con el servidor corriendo, bun run capturas:portada <demo> [base]   (por defecto discoteca en http://localhost:3000)
// Celular 390×844 a 2x (780×1688) y navegador 1280×800, en webp. La barra de la demo se oculta: la portada pone su propio marco.
import { chromium, devices } from "@playwright/test";
import sharp from "sharp";

const demo = process.argv[2] ?? "discoteca";
const base = process.argv[3] ?? "http://localhost:3000";

const sinBarra = "body > div > div.sticky:first-child, .sticky.top-0.z-\\[70\\] { display: none !important; }";

// Qué se captura de cada demo: [archivo, ancho, alto, preparar la página]
const tomas = {
  discoteca: [
    ["discoteca-inicio", "movil", async () => {}],
    [
      "discoteca-plano",
      "movil",
      async (p) => {
        await p.getByRole("button", { name: "Pista", exact: true }).click();
        // El Plano queda al centro de la pantalla, con el título del bloque arriba.
        await p.locator("#boxes").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 170));
      },
    ],
    ["discoteca-pc", "pc", async () => {}],
  ],
  brosteria: [
    ["don-lucho-inicio", "movil", async () => {}],
    [
      "don-lucho-carta",
      "movil",
      async (p) => {
        // Sin la barra de la demo, las categorías se pegan al borde de arriba.
        await p.addStyleTag({ content: "nav.sticky { top: 0 !important; }" });
        await p.getByRole("button", { name: "Agregar Broaster x6" }).click();
        await p.locator("#carta-broaster").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 40));
      },
    ],
    [
      "don-lucho-dueno",
      "pc",
      async (p) => {
        await p.goto(p.url() + "/dueno");
        await p.waitForLoadState("networkidle");
        await p.addStyleTag({ content: sinBarra });
      },
    ],
  ],
  barberia: [
    ["navaja-inicio", "movil", async () => {}],
    [
      "navaja-menu",
      "movil",
      async (p) => p.locator("#cortes ul").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 16)),
    ],
    [
      "navaja-dueno",
      "pc",
      async (p) => {
        await p.goto(p.url() + "/dueno");
        await p.waitForLoadState("networkidle");
        await p.addStyleTag({ content: sinBarra });
      },
    ],
  ],
};
if (!tomas[demo]) throw new Error(`No hay capturas definidas para "${demo}". Agrégalas en scripts/capturas-portada.mjs.`);

const equipos = {
  movil: { ...devices["iPhone 15"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  pc: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
};
const salida = { movil: [780, 1688], pc: [1280, 800] };

const navegador = await chromium.launch();
for (const [archivo, equipo, preparar] of tomas[demo]) {
  const opciones = { ...equipos[equipo] };
  delete opciones.defaultBrowserType;
  const pagina = await (await navegador.newContext({ ...opciones, reducedMotion: "reduce" })).newPage();
  await pagina.goto(`${base}/demos/${demo}`);
  await pagina.waitForLoadState("networkidle");
  await pagina.addStyleTag({ content: sinBarra });
  await preparar(pagina);
  await pagina.waitForTimeout(900);
  const [w, h] = salida[equipo];
  await sharp(await pagina.screenshot())
    .resize(w, h, { fit: "cover", position: "top" })
    .webp({ quality: 80 })
    .toFile(`public/home/${archivo}.webp`);
  await pagina.close();
  console.log(`public/home/${archivo}.webp`);
}
await navegador.close();

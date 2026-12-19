// Vista previa de cada Evento al compartir el link (decisión 70): el flyer real, tal como se ve en la página,
// centrado sobre el fondo teñido del Evento. 1200×630 JPEG en public/demos/discoteca/og-<id>.jpg.
// Uso: con el servidor corriendo, bun run og [base]   (por defecto http://localhost:3000)
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const eventos = [
  ["salsa", "salsa-brava"],
  ["neon", "noche-neon"],
  ["perreo", "perreo-navideno"],
  ["anio", "ano-nuevo"],
];
const [W, H, ALTO] = [1200, 630, 570];

const navegador = await chromium.launch();
const pagina = await (
  await navegador.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
).newPage();
for (const [id, slug] of eventos) {
  await pagina.goto(`${base}/demos/discoteca/${slug}`);
  await pagina.waitForLoadState("networkidle");
  await pagina.waitForTimeout(600);
  const flyer = await pagina.getByRole("article", { name: /^Flyer de / }).screenshot();
  const ancho = Math.round((ALTO * 4) / 5);
  const recorte = await sharp(flyer).resize(ancho, ALTO).toBuffer();
  const fondo = await sharp(`public/demos/discoteca/fondo-${id}.webp`)
    .resize(W, H, { fit: "cover" })
    .modulate({ brightness: 0.55 })
    .toBuffer();
  await sharp(fondo)
    .composite([{ input: recorte, left: Math.round((W - ancho) / 2), top: Math.round((H - ALTO) / 2) }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public/demos/discoteca/og-${id}.jpg`);
  console.log(`public/demos/discoteca/og-${id}.jpg`);
}
await navegador.close();

import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { irA } from "./ayudantes";

// Decisión 126: el color de cada Evento se nota en el fondo de la portada, también sobre fotos oscuras.

const eventos = ["salsa-brava", "noche-neon", "perreo-navideno", "ano-nuevo"];

// Canal sRGB (0–255) a lineal: lo comparten la croma OKLCH y la luminancia WCAG.
const canal = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

// sRGB (0–255) → croma OKLCH (Björn Ottosson): cuánto color tiene un píxel, sin importar si es claro u oscuro.
function croma(r: number, g: number, b: number) {
  const [R, G, B] = [canal(r), canal(g), canal(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return Math.hypot(a, bOk);
}

// Croma promedio de una zona de la pantalla.
async function cromaDe(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const { data, info } = await sharp(await page.screenshot({ clip }))
    .raw()
    .toBuffer({ resolveWithObject: true });
  let suma = 0;
  const n = info.width * info.height;
  for (let i = 0; i < n; i++) suma += croma(data[i * info.channels], data[i * info.channels + 1], data[i * info.channels + 2]);
  return suma / n;
}

// Mínimo calibrado con Vie 25 (verde) antes del resplandor, el único Evento que ya se veía teñido: medía 0,031 en PC
// y 0,034 en Android. Salsa Brava medía 0,026 y Año Nuevo 0 (su foto es casi negra junto al flyer).
const CROMA_MINIMO = 0.035;

for (const slug of eventos) {
  test(`el color del Evento se nota en el fondo junto al flyer: ${slug}`, async ({ page }) => {
    await irA(page, `/demos/discoteca/${slug}`);
    const flyer = (await page.getByRole("article", { name: /^Flyer de/ }).boundingBox())!;
    // Franja a la izquierda del flyer, en su mitad central (lejos de la sombra de abajo y de los chips de arriba).
    const ancho = Math.min(40, flyer.x - 2);
    const franja = { x: flyer.x - ancho - 2, y: flyer.y + flyer.height * 0.25, width: ancho, height: flyer.height * 0.5 };
    expect(await cromaDe(page, franja)).toBeGreaterThan(CROMA_MINIMO);
  });
}

// Luminancia relativa WCAG de un píxel sRGB y contraste entre dos luminancias.
const luminancia = (r: number, g: number, b: number) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
const contraste = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const GRIS = luminancia(0xb5, 0xb5, 0xb5); // el gris más tenue del texto de la portada (blanco al 70 %)

for (const slug of eventos) {
  test(`el texto de la portada mantiene contraste AA sobre el resplandor: ${slug}`, async ({ page }) => {
    await irA(page, `/demos/discoteca/${slug}`);
    // Los textos de la columna del título (fecha, título, género, lineup y Cupos), sin los botones.
    const cajas = await page
      .locator('section[aria-labelledby="titulo-noche"] > div:nth-child(2) :is(p, h1, span):not(button *)')
      .evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { texto: el.textContent!.trim().slice(0, 30), x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
        }),
      );
    expect(cajas.length).toBeGreaterThan(8);
    // Solo queda el fondo: el texto se vuelve transparente y se esconde lo fijo (la barra del celular) que lo taparía.
    await page.addStyleTag({ content: "* { color: transparent !important; } .fixed, nextjs-portal { visibility: hidden !important; }" });
    const { data, info } = await sharp(await page.screenshot({ fullPage: true, scale: "css" }))
      .raw()
      .toBuffer({ resolveWithObject: true });
    const bajos: string[] = [];
    for (const c of cajas) {
      let fondoMasClaro = 0;
      for (let y = Math.round(c.y); y < Math.round(c.y + c.height); y++)
        for (let x = Math.round(c.x); x < Math.round(c.x + c.width); x++) {
          const i = (y * info.width + x) * info.channels;
          fondoMasClaro = Math.max(fondoMasClaro, luminancia(data[i], data[i + 1], data[i + 2]));
        }
      if (contraste(GRIS, fondoMasClaro) < 4.5) bajos.push(`"${c.texto}": ${contraste(GRIS, fondoMasClaro).toFixed(2)}:1`);
    }
    expect(bajos).toEqual([]);
  });
}

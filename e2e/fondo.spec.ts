import { expect, test, type Page } from "@playwright/test";
import { contraste, croma, irA, luminancia, pixelesDe, type Zona } from "./ayudantes";

// Decisión 126: el color de cada Evento se nota en el fondo de la portada, también sobre fotos oscuras.

const eventos = ["salsa-brava", "noche-neon", "perreo-navideno", "ano-nuevo"];

// Croma promedio de una zona de la pantalla.
async function cromaDe(page: Page, zona: Zona) {
  let [suma, n] = [0, 0];
  for (const [r, g, b] of (await pixelesDe(page, zona))()) [suma, n] = [suma + croma(r, g, b), n + 1];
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
    const pixeles = await pixelesDe(page);
    const bajos: string[] = [];
    for (const c of cajas) {
      let fondoMasClaro = 0;
      for (const [r, g, b] of pixeles(c)) fondoMasClaro = Math.max(fondoMasClaro, luminancia(r, g, b));
      if (contraste(GRIS, fondoMasClaro) < 4.5) bajos.push(`"${c.texto}": ${contraste(GRIS, fondoMasClaro).toFixed(2)}:1`);
    }
    expect(bajos).toEqual([]);
  });
}

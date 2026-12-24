import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// Decisión 103: «botones de 44 px mínimo» (calidad-visual.md) tiene su prueba. En celular, todo lo que se
// toca (botones, links, radios, Boxes del Plano) mide al menos 44 × 44 px.
// Fuera de la regla, por el ticket #15: los links dentro de un párrafo y la barra de demo de PX Studio
// (lleva `data-fuera-44px`). Si otro control de verdad necesita ser más chico, se anota como decisión nueva.
const MINIMO = 44;

async function controlesChicos(page: Page) {
  return page.evaluate((minimo) => {
    // Con una hoja abierta solo se revisa la hoja: lo de atrás queda tapado a propósito.
    const modales = [...document.querySelectorAll("[role='dialog'][aria-modal='true']")];
    const raiz = modales.at(-1) ?? document.body;
    const tocables = raiz.querySelectorAll(
      "a[href], button, [role='button'], [role='radio'], [role='tab'], [role='link'], [role='switch'], [role='checkbox'], input:not([type='hidden']), select, textarea, summary",
    );
    const nombre = (el: Element) =>
      (el.getAttribute("aria-label") ?? el.textContent ?? el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
    const chicos: string[] = [];
    for (const original of tocables) {
      // Un radio o casilla escondido se toca por su etiqueta: se mide la etiqueta.
      const el = original instanceof HTMLInputElement && original.labels?.length ? original.labels[0] : original;
      if (el.closest("[data-fuera-44px], [inert]") || (el instanceof HTMLAnchorElement && el.closest("p"))) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || cs.display === "none") continue;
      // Se redondea a medio píxel: 43,6 es 44 en la pantalla de un celular.
      if (r.width + 0.5 < minimo || r.height + 0.5 < minimo)
        chicos.push(`${nombre(el)}: ${r.width.toFixed(1)} × ${r.height.toFixed(1)} px`);
    }
    return [...new Set(chicos)].slice(0, 10);
  }, MINIMO);
}

test("los controles de la discoteca miden 44 px o más en celular: portada, hoja, Plano, pago y Pase", async ({ page, isMobile }) => {
  test.skip(!isMobile, "La regla es para celular (calidad-visual.md); en PC el puntero es fino.");
  // Recorre cinco pantallas y un pago: en WebKit, con todas las pruebas en paralelo, pasa de 30 s.
  test.setTimeout(60_000);
  await irA(page, "/demos/discoteca", { reposo: 800 });
  expect(await controlesChicos(page), "portada").toEqual([]);

  await page
    .getByRole("button", { name: /^Comprar Entrada desde/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await controlesChicos(page), "hoja de compra").toEqual([]);
  await page.getByRole("dialog").getByRole("button", { name: "Cerrar" }).click();

  // «Todo el local» queda fuera: ahí los Boxes se tocan entre sí (decisión 111). Los 12 Boxes llevan la marca de excepción solo ahí,
  // para que la excepción no se ensanche sin que se note; en cada zona sí se miden.
  const boxesFuera = page.locator("g[role='button'][data-fuera-44px]");
  await expect(boxesFuera).toHaveCount(12);
  const zonas = page.getByRole("group", { name: "Acercar una zona del Plano" });
  for (const zona of [/^Mezzanine/, /^Terraza/, /^Pista$/]) {
    await zonas.getByRole("button", { name: zona }).click();
    await expect(boxesFuera).toHaveCount(0);
    // El zoom del Plano tarda ~0,8 s y el área de toque se calcula con el zoom al que llega: se reintenta hasta que asiente.
    await expect.poll(() => controlesChicos(page), { message: `Plano, zona ${zona}`, timeout: 5_000 }).toEqual([]);
  }
  await page.getByRole("button", { name: /^Box P3, Silver/ }).click();
  await expect(page.getByRole("button", { name: /^Separar Box P3/ })).toBeVisible();
  expect(await controlesChicos(page), "detalle del Box").toEqual([]);

  await page.getByRole("button", { name: /^Separar Box P3/ }).click();
  await expect(page.getByRole("dialog", { name: /Pagar S\// })).toBeVisible();
  expect(await controlesChicos(page), "pago").toEqual([]);
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });
  await expect.poll(() => controlesChicos(page), { message: "Pase" }).toEqual([]);
});

test("los controles de la brostería miden 44 px o más en celular: carta, cantidad, hoja y Vista del dueño", async ({ page, isMobile }) => {
  test.skip(!isMobile, "La regla es para celular (calidad-visual.md); en PC el puntero es fino.");
  await irA(page, "/demos/brosteria", { reposo: 500 });
  await page.getByRole("button", { name: "Agregar Combo Dúo" }).click();
  expect(await controlesChicos(page), "carta con un plato agregado").toEqual([]);
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();
  const hoja = page.getByRole("dialog", { name: "Tu pedido" });
  await expect(hoja).toBeVisible();
  expect(await controlesChicos(page), "hoja del pedido").toEqual([]);
  await hoja.getByRole("button", { name: /efectivo/ }).click();
  await irA(page, "/demos/brosteria/dueno", { reposo: 500 });
  await expect(page.getByRole("button", { name: "A cocina" })).toBeVisible();
  expect(await controlesChicos(page), "Vista del dueño").toEqual([]);
});

test("los controles de la barbería miden 44 px o más en celular", async ({ page, isMobile }) => {
  test.skip(!isMobile, "La regla es para celular (calidad-visual.md); en PC el puntero es fino.");
  await irA(page, "/demos/barberia", { reposo: 500 });
  expect(await controlesChicos(page)).toEqual([]);
  await irA(page, "/demos/barberia/dueno", { reposo: 500 });
  expect(await controlesChicos(page)).toEqual([]);
});

test("los controles de la portada y la Tarjeta miden 44 px o más en celular", async ({ page, isMobile }) => {
  test.skip(!isMobile, "La regla es para celular (calidad-visual.md); en PC el puntero es fino.");
  await irA(page, "/", { reposo: 500 });
  expect(await controlesChicos(page), "portada").toEqual([]);
  await irA(page, "/card", { reposo: 500 });
  expect(await controlesChicos(page), "Tarjeta").toEqual([]);
});

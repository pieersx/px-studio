import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// Decisión 63: ningún texto se sale de su caja ni pisa a otro, en Android, iPhone y PC.
const rutas = [
  "/",
  "/demos/discoteca",
  "/demos/discoteca/dueno",
  "/demos/discoteca/puerta",
  "/demos/brosteria",
  "/demos/brosteria/dueno",
  "/demos/barberia",
  "/demos/barberia/dueno",
];

// Revisa toda la página: textos que se salen de su caja, de su contenedor o de la pantalla, y textos encimados.
// Incluye los textos decorativos (aria-hidden), como el título del flyer, y los dibujados con CSS (::before y
// ::after): también se ven.
// dentroDe: un selector para revisar solo esa parte de la página (por defecto, toda, o la hoja abierta).
async function textosConProblemas(page: Page, dentroDe?: string) {
  return page.evaluate((dentroDe) => {
    const visibles = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0";
    };
    const textoPropio = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0);
    const textoDeCss = (el: Element) =>
      ["::before", "::after"].some((p) => !["none", "normal", '""'].includes(getComputedStyle(el, p).content));
    // Cómo se nombra un texto en el reporte; el dibujado con CSS se nombra por el texto de su bloque (la cifra legible).
    const nombre = (el: Element, largo = 40) =>
      (el.textContent!.trim() || el.closest("dd, li, p, div")?.textContent?.trim() || el.tagName).slice(0, largo);
    // Con una hoja abierta solo se revisa la hoja: lo de atrás queda tapado a propósito.
    const modales = [...document.querySelectorAll("[role='dialog'][aria-modal='true']")];
    const raiz = (dentroDe && document.querySelector(dentroDe)) || modales.at(-1) || document.body;
    // Hojas de texto: elementos con texto propio o dibujado con CSS, fuera de SVG y de cintas que se desplazan.
    const hojas = [...raiz.querySelectorAll("*")].filter(
      (el) =>
        !(el instanceof SVGElement) &&
        !el.closest("svg, script, style, .marquee, [data-sin-chequeo]") &&
        (textoPropio(el) || textoDeCss(el)) &&
        visibles(el),
    );
    // El bloque que da el espacio a un texto: el primer ancestro que no es en línea ni recorta (los que recortan,
    // como la ventana de un dígito que rueda, se saltan: lo que importa es si el conjunto cabe en su bloque).
    const bloque = (el: Element) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.display.startsWith("inline") || cs.display === "contents" || cs.overflowX !== "visible") continue;
        return a;
      }
      return null;
    };
    const fuera: string[] = [];
    const ancho = document.documentElement.clientWidth;
    for (const el of hojas) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const corta = cs.overflowX !== "visible" || cs.textOverflow === "ellipsis";
      if (!corta && el.scrollWidth > el.clientWidth + 2 && cs.display !== "inline") fuera.push(`se sale de su caja: "${nombre(el)}"`);
      const b = bloque(el);
      if (b && !b.closest("[role='region'], .overflow-x-auto") && b.scrollWidth > b.clientWidth + 2)
        fuera.push(`se sale de su contenedor: "${nombre(el)}"`);
      if (r.right > ancho + 1 && !el.closest("[role='region'], .overflow-x-auto")) fuera.push(`se sale de la pantalla: "${nombre(el)}"`);
    }
    // Lo que se ve de un texto: su caja recortada por los ancestros que esconden lo que sobra.
    const recorte = (el: Element) => {
      let { left, right, top, bottom } = el.getBoundingClientRect();
      for (let a = el.parentElement; a; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
        const q = a.getBoundingClientRect();
        [left, right, top, bottom] = [Math.max(left, q.left), Math.min(right, q.right), Math.max(top, q.top), Math.min(bottom, q.bottom)];
      }
      return { left, right, top, bottom };
    };
    // Lo fijo o pegado al borde (barra del celular, barra de la demo) tapa contenido a propósito al hacer scroll:
    // solo se compara con lo que también es fijo.
    const fijo = (el: Element | null): boolean =>
      !!el && (["fixed", "sticky"].includes(getComputedStyle(el).position) || fijo(el.parentElement));
    const rects = hojas.map((el) => ({ el, r: recorte(el), fijo: fijo(el) }));
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i],
          b = rects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el) || a.fijo !== b.fijo) continue;
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (x > 3 && y > 3) fuera.push(`se encima: "${nombre(a.el, 30)}" con "${nombre(b.el, 30)}"`);
      }
    return [...new Set(fuera)].slice(0, 10);
  }, dentroDe);
}

for (const ruta of rutas) {
  test(`sin textos desbordados ni encimados en ${ruta}`, async ({ page }) => {
    await irA(page, ruta, { reposo: 800 });
    expect(await textosConProblemas(page)).toEqual([]);
  });
}

// Los tres dispositivos miden 393 px o más; muchos Android miden 360, y ahí el Plano de Órbita se cortaba (PR 43).
for (const ruta of rutas) {
  test(`sin textos desbordados en un celular angosto en ${ruta}`, async ({ page }) => {
    test.skip(test.info().project.name === "pc", "Solo celulares");
    await page.setViewportSize({ width: 360, height: 740 });
    await irA(page, ruta, { reposo: 800 });
    expect(await textosConProblemas(page)).toEqual([]);
  });
}

// #7: el Modo puerta con un resultado en pantalla, uno por cada color y palabra.
test("sin textos desbordados ni encimados en el Modo puerta con un resultado en pantalla", async ({ page }) => {
  await irA(page, "/demos/discoteca/puerta", { reposo: 500 });
  const campo = page.getByRole("textbox", { name: "Código del Pase" });
  for (const [codigo, palabra] of [
    ["ORB-NEON1", "Válido"],
    ["ORB-NEON1", "Ya usado"],
    ["ORB-SALSA1", "Otra noche"],
    ["ORB-ZZZZZ", "No existe"],
  ]) {
    await campo.fill(codigo);
    await page.getByRole("button", { name: "Validar" }).click();
    await expect(page.getByRole("status")).toContainText(palabra);
    expect(await textosConProblemas(page), palabra).toEqual([]);
  }
});

// Los días de la reserva se deslizan de lado: si su caja no se encoge, empuja la tarjeta fuera de la pantalla del celular.
test("sin textos desbordados en los 4 pasos de la reserva de la barbería", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-21T12:00:00"));
  await irA(page, "/demos/barberia", { reposo: 500 });
  const reserva = page.locator("#reserva");
  const revisar = async (paso: string) => {
    await expect(reserva.getByRole("heading", { name: paso })).toBeVisible();
    // El paso entra con una transición corta: se mide cuando ya se asentó.
    await expect.poll(() => textosConProblemas(page, "#reserva"), { message: paso }).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), paso).toBe(0);
    const { x, width } = (await reserva.getByRole("heading", { name: paso }).locator("../..").boundingBox())!;
    expect(x + width, `${paso}: la tarjeta cabe`).toBeLessThanOrEqual(page.viewportSize()!.width);
  };
  await revisar("Elige tu corte");
  await reserva.getByRole("button", { name: /Mullet moderno/ }).click();
  await revisar("Elige barbero");
  await reserva.getByRole("button", { name: /José/ }).click();
  await revisar("Elige día y hora");
  await reserva.locator('[role="radio"][aria-label]:not([disabled])').first().click();
  await reserva.getByRole("button", { name: "Continuar" }).click();
  await revisar("Confirma");
});

test("sin textos desbordados en la hoja del pedido y el seguimiento de la brostería", async ({ page }) => {
  await irA(page, "/demos/brosteria", { reposo: 500 });
  for (const plato of ["Combo Familiar", "Alitas acevichadas x8", "Salchipapa a lo pobre"]) {
    await page.getByRole("button", { name: `Agregar ${plato}` }).click();
  }
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();
  const hoja = page.getByRole("dialog", { name: "Tu pedido" });
  await expect(hoja).toBeVisible();
  expect(await textosConProblemas(page), "hoja del pedido").toEqual([]);
  await hoja.getByRole("button", { name: /efectivo/ }).click();
  await expect(hoja).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Seguimiento del pedido" })).toBeVisible();
  expect(await textosConProblemas(page), "seguimiento").toEqual([]);
});

test("sin textos encimados en las hojas de la discoteca: compra, Box y Pase", async ({ page }) => {
  // Recorre cuatro pantallas y un pago: en WebKit, con todas las pruebas en paralelo, pasa de 30 s.
  test.setTimeout(60_000);
  await irA(page, "/demos/discoteca", { reposo: 800 });

  // La noche con los nombres más largos es la que se chocaba en el flyer.
  await page.getByRole("button", { name: "Jue 31" }).click();
  // El flyer anterior sigue en la página mientras sale: se mide cuando ya no está, no tras una espera fija.
  await expect(page.getByRole("article", { name: /^Flyer de NOCHE NEÓN/ })).toHaveCount(0);
  expect(await textosConProblemas(page), "portada de Año Nuevo").toEqual([]);

  await page
    .getByRole("button", { name: /^Comprar Entrada desde/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await textosConProblemas(page), "hoja de compra").toEqual([]);
  await page.getByRole("dialog").getByRole("button", { name: "Cerrar" }).click();

  await page.getByRole("button", { name: "Pista", exact: true }).click();
  await page.getByRole("button", { name: /^Box P3, Silver/ }).click();
  await expect(page.getByRole("button", { name: /^Separar Box P3/ })).toBeVisible();
  expect(await textosConProblemas(page), "detalle del Box").toEqual([]);

  await page.getByRole("button", { name: /^Separar Box P3/ }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(600);
  expect(await textosConProblemas(page), "Pase").toEqual([]);
});

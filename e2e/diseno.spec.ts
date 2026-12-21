import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// Decisión 63: ningún texto se sale de su caja ni pisa a otro, en Android, iPhone y PC.
const rutas = ["/", "/demos/discoteca", "/demos/discoteca/dueno", "/demos/discoteca/puerta", "/demos/brosteria", "/demos/barberia"];

// Revisa toda la página: textos que se salen de su caja, de su contenedor o de la pantalla, y textos encimados.
// Incluye los textos decorativos (aria-hidden), como el título del flyer, y los dibujados con CSS (::before y
// ::after, como los dígitos que ruedan en la Vista del dueño): también se ven.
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

// Ticket #23: las cifras de la Vista del dueño se revisan también a mitad de la vuelta de sus dígitos.
test("sin textos desbordados ni encimados en la Vista del dueño mientras ruedan las cifras", async ({ page }) => {
  await page.clock.install();
  await irA(page, "/demos/discoteca/dueno", { conMovimiento: true });
  // Llega una Venta simulada y se mide apenas aparece: la vuelta de los dígitos es una transición CSS de 0,9 s
  // en tiempo real (el reloj falso solo adelanta los temporizadores de la página).
  await page.clock.fastForward(10_400);
  await expect(page.getByRole("region", { name: "Últimas ventas" }).getByText("Ejemplo")).toBeVisible();
  // Solo las cifras: con el reloj falso, la animación de entrada de la lista (Motion) queda a medias.
  expect(await textosConProblemas(page, "dl")).toEqual([]);
});

test("sin textos encimados en las hojas de la discoteca: compra, Box y Pase", async ({ page }) => {
  // Recorre cuatro pantallas y un pago: en WebKit, con todas las pruebas en paralelo, pasa de 30 s.
  test.setTimeout(60_000);
  await irA(page, "/demos/discoteca", { reposo: 800 });

  // La noche con los nombres más largos es la que se chocaba en el flyer.
  await page.getByRole("button", { name: "Mié 31" }).click();
  // El flyer anterior sigue en la página mientras sale: se mide cuando ya no está, no tras una espera fija.
  await expect(page.getByRole("article", { name: /^Flyer de NOCHE NEÓN/ })).toHaveCount(0);
  expect(await textosConProblemas(page), "portada de Año Nuevo").toEqual([]);

  await page
    .getByRole("button", { name: /Comprar Entrada/ })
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

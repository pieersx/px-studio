import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// Decisión 63: ningún texto se sale de su caja ni pisa a otro, en Android, iPhone y PC.
const rutas = ["/", "/demos/discoteca", "/demos/discoteca/dueno", "/demos/brosteria", "/demos/barberia"];

// Revisa toda la página: textos que se salen de su caja o de la pantalla, y textos encimados.
// Incluye los textos decorativos (aria-hidden), como el título del flyer: también se ven.
async function textosConProblemas(page: Page) {
  return page.evaluate(() => {
    const visibles = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0";
    };
    // Con una hoja abierta solo se revisa la hoja: lo de atrás queda tapado a propósito.
    const modales = [...document.querySelectorAll("[role='dialog'][aria-modal='true']")];
    const raiz = modales.at(-1) ?? document.body;
    // Hojas de texto: elementos con texto propio, fuera de SVG y de cintas que se desplazan.
    const hojas = [...raiz.querySelectorAll("*")].filter(
      (el) =>
        !(el instanceof SVGElement) &&
        !el.closest("svg, script, style, .marquee, [data-sin-chequeo]") &&
        [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0) &&
        visibles(el),
    );
    const fuera: string[] = [];
    const ancho = document.documentElement.clientWidth;
    for (const el of hojas) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const corta = cs.overflowX !== "visible" || cs.textOverflow === "ellipsis";
      if (!corta && el.scrollWidth > el.clientWidth + 2 && cs.display !== "inline") fuera.push(`se sale de su caja: "${el.textContent!.trim().slice(0, 40)}"`);
      if (r.right > ancho + 1 && !el.closest("[role='region'], .overflow-x-auto")) fuera.push(`se sale de la pantalla: "${el.textContent!.trim().slice(0, 40)}"`);
    }
    // Lo fijo o pegado al borde (barra del celular, barra de la demo) tapa contenido a propósito al hacer scroll:
    // solo se compara con lo que también es fijo.
    const fijo = (el: Element | null): boolean => !!el && (["fixed", "sticky"].includes(getComputedStyle(el).position) || fijo(el.parentElement));
    const rects = hojas.map((el) => ({ el, r: el.getBoundingClientRect(), fijo: fijo(el) }));
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i], b = rects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el) || a.fijo !== b.fijo) continue;
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (x > 3 && y > 3) fuera.push(`se encima: "${a.el.textContent!.trim().slice(0, 30)}" con "${b.el.textContent!.trim().slice(0, 30)}"`);
      }
    return [...new Set(fuera)].slice(0, 10);
  });
}

for (const ruta of rutas) {
  test(`sin textos desbordados ni encimados en ${ruta}`, async ({ page }) => {
    await irA(page, ruta, { reposo: 800 });
    expect(await textosConProblemas(page)).toEqual([]);
  });
}

// Ticket #23: los dígitos de la Vista del dueño son contenido generado y el revisor de textos no los ve.
// Aquí se mide la cifra dibujada mientras rueda: una sola línea y dentro de su tarjeta.
test("las cifras de la Vista del dueño no se parten ni se salen mientras ruedan", async ({ page }) => {
  await page.clock.install();
  await irA(page, "/demos/discoteca/dueno", { conMovimiento: true });
  // Llega una venta de ejemplo y se mide apenas aparece: la vuelta de los dígitos es una transición CSS de 0,9 s
  // en tiempo real (el reloj falso solo adelanta los temporizadores de la página).
  await page.clock.fastForward(10_400);
  await expect(page.getByRole("region", { name: "Últimas ventas" }).getByText("Ejemplo")).toBeVisible();
  const problemas = await page.evaluate(() =>
    [...document.querySelectorAll("dl .cifra")].flatMap((cifra) => {
      const r = cifra.getBoundingClientRect();
      // El espacio del texto es el de su <dd>, ya sin el relleno de la tarjeta.
      const tarjeta = cifra.closest("dd")!.getBoundingClientRect();
      const letra = parseFloat(getComputedStyle(cifra).fontSize);
      const texto = cifra.previousElementSibling!.textContent;
      return [
        ...(r.height > letra * 1.5 ? [`se parte: ${texto}`] : []),
        ...(r.right > tarjeta.right || r.left < tarjeta.left ? [`se sale de su tarjeta: ${texto}`] : []),
      ];
    }),
  );
  expect(problemas).toEqual([]);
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

  await page.getByRole("button", { name: /Comprar Entrada/ }).first().click();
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

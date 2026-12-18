import { expect, test } from "@playwright/test";

// Decisión 63: ningún texto se sale de su caja ni pisa a otro, en Android, iPhone y PC.
const rutas = ["/", "/demos/discoteca", "/demos/discoteca/dueno", "/demos/brosteria", "/demos/barberia"];

for (const ruta of rutas) {
  test(`sin textos desbordados ni encimados en ${ruta}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);

    const problemas = await page.evaluate(() => {
      const visibles = (el: Element) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0";
      };
      // Hojas de texto: elementos con texto propio, fuera de SVG y de cintas que se desplazan.
      const hojas = [...document.querySelectorAll("main *")].filter(
        (el) =>
          !(el instanceof SVGElement) &&
          !el.closest("svg, [aria-hidden='true'], .marquee, [data-sin-chequeo]") &&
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
      // La barra fija del celular tapa contenido a propósito: solo se compara con lo que también es fijo.
      const fijo = (el: Element | null): boolean => !!el && (getComputedStyle(el).position === "fixed" || fijo(el.parentElement));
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
    expect(problemas).toEqual([]);
  });
}

import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

// Abre una ruta como la vería alguien con movimiento reducido y espera a que la página termine de cargar.
// En WebKit, un toque antes de que la página hidrate se pierde: por eso nadie navega con page.goto directo.
// conMovimiento: para las pruebas que miden una animación (como los números que corren).
export async function irA(
  page: Page,
  ruta: string,
  { reposo = 0, conMovimiento = false }: { reposo?: number; conMovimiento?: boolean } = {},
) {
  await page.emulateMedia({ reducedMotion: conMovimiento ? "no-preference" : "reduce" });
  await sinToquesAlOverlayDeNext(page);
  await page.goto(ruta);
  await page.waitForLoadState("networkidle");
  if (reposo) await page.waitForTimeout(reposo);
}

// Solo con `next dev` (bun run e2e:dev): la insignia de DevTools crece cuando llega una Insight, en segundo plano y a
// veces después del primer toque, y en celular tapa el botón fijo de abajo (#25). Sigue visible en las capturas, pero
// ya no recibe toques. Va como script de inicio porque `next dev` a veces recarga la página sola tras el primer
// `goto`. Contra el build no hay `nextjs-portal` y no cambia nada.
const conOverlaySinToques = new WeakSet<Page>();
async function sinToquesAlOverlayDeNext(page: Page) {
  if (conOverlaySinToques.has(page)) return;
  conOverlaySinToques.add(page);
  await page.addInitScript(() => {
    const estilo = () => {
      const s = document.createElement("style");
      s.textContent = "nextjs-portal { pointer-events: none !important; }";
      document.head.append(s);
    };
    if (document.head) estilo();
    else document.addEventListener("DOMContentLoaded", estilo, { once: true });
  });
}

// Completa el pago simulado con Yape usando los datos de prueba de la demo.
export async function pagarConYape(page: Page) {
  const pago = page.getByRole("dialog", { name: /Pagar S\// });
  await expect(pago).toBeVisible();
  await pago.getByPlaceholder("9XX XXX XXX").fill("999888777");
  await pago.getByPlaceholder("••••••").fill("123456");
  await pago.getByRole("button", { name: /^Pagar S\// }).click();
}

// ---------- Color en pantalla: para las pruebas que miden lo que se ve (decisión 126) ----------

export type Zona = { x: number; y: number; width: number; height: number };

// Los píxeles de una zona (o de toda la página) en escala CSS, recorridos con coordenadas de la página. Sin
// `scale: "css"`, un celular devuelve varios píxeles por cada px CSS (2,625 en el Pixel 7) y una caja medida con
// boundingBox apunta a otro lugar de la imagen (#31).
export async function pixelesDe(page: Page, zona?: Zona) {
  const captura = await page.screenshot(zona ? { clip: zona, scale: "css" } : { fullPage: true, scale: "css" });
  const { data, info } = await sharp(captura).raw().toBuffer({ resolveWithObject: true });
  const [x0, y0] = [zona?.x ?? 0, zona?.y ?? 0];
  // Las cajas traen medidas fraccionarias: el recorrido se queda dentro de la captura.
  const dentro = (desde: number, largo: number, tope: number) => [
    Math.max(0, Math.round(desde)),
    Math.min(tope, Math.round(desde + largo)),
  ];
  return function* (z: Zona = zona ?? { x: 0, y: 0, width: info.width, height: info.height }) {
    const [xi, xf] = dentro(z.x - x0, z.width, info.width);
    const [yi, yf] = dentro(z.y - y0, z.height, info.height);
    for (let y = yi; y < yf; y++)
      for (let x = xi; x < xf; x++) {
        const i = (y * info.width + x) * info.channels;
        yield [data[i], data[i + 1], data[i + 2]] as const;
      }
  };
}

// Canal sRGB (0–255) a lineal: lo comparten la croma OKLCH y la luminancia WCAG.
const canal = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

// Croma OKLCH (Björn Ottosson): cuánto color tiene un píxel, sin importar si es claro u oscuro.
export function croma(r: number, g: number, b: number) {
  const [R, G, B] = [canal(r), canal(g), canal(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return Math.hypot(a, bOk);
}

// Luminancia relativa WCAG de un píxel y contraste entre dos luminancias.
export const luminancia = (r: number, g: number, b: number) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
export const contraste = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

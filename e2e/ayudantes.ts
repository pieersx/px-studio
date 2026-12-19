import { expect, type Page } from "@playwright/test";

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

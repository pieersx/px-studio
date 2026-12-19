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
  await page.goto(ruta);
  await page.waitForLoadState("networkidle");
  if (reposo) await page.waitForTimeout(reposo);
}

// Completa el pago simulado con Yape usando los datos de prueba de la demo.
export async function pagarConYape(page: Page) {
  const pago = page.getByRole("dialog", { name: /Pagar S\// });
  await expect(pago).toBeVisible();
  await pago.getByPlaceholder("9XX XXX XXX").fill("999888777");
  await pago.getByPlaceholder("••••••").fill("123456");
  await pago.getByRole("button", { name: /^Pagar S\// }).click();
}

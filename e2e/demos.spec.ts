import jsQR from "jsqr";
import { expect, test, type Page } from "@playwright/test";

// Recorre el ciclo completo de cada Demo: el Usuario final compra o reserva,
// y lo comprado aparece en la Vista del dueño.

// Espera a que la página termine de cargar sus scripts: en WebKit un toque antes de hidratar se pierde.
async function irA(page: Page, ruta: string) {
  await page.goto(ruta);
  await page.waitForLoadState("networkidle");
}

async function pagarConYape(page: Page) {
  const pago = page.getByRole("dialog", { name: /Pagar S\// });
  await expect(pago).toBeVisible();
  await pago.getByPlaceholder("9XX XXX XXX").fill("999888777");
  await pago.getByPlaceholder("••••••").fill("123456");
  await pago.getByRole("button", { name: /^Pagar S\// }).click();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("brostería: pedido pagado llega a la Vista del dueño y avanza de estado", async ({ page }) => {
  await irA(page, "/demos/brosteria");
  // En WebKit el primer toque puede llegar antes de que la página hidrate: se reintenta.
  const otro = page.getByRole("button", { name: "Agregar otro Combo Familiar" });
  await expect(async () => {
    await page.getByRole("button", { name: "Agregar Combo Familiar" }).click({ timeout: 2000 });
    await expect(otro).toBeVisible({ timeout: 1500 });
  }).toPass();
  await otro.click();
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();

  const hoja = page.getByRole("dialog", { name: "Tu pedido" });
  await hoja.getByRole("button", { name: /Magdalena/ }).click();
  await hoja.getByLabel("Tu nombre").fill("Prueba E2E");
  await expect(hoja.getByText("S/ 144.80")).toBeVisible();
  await hoja.getByRole("button", { name: "Ir a pagar" }).click();
  await pagarConYape(page);

  const seguimiento = page.getByRole("dialog", { name: "Seguimiento del pedido" });
  await expect(seguimiento.getByText("¡Recibimos tu pedido!")).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/brosteria/dueno");
  const nuevos = page.getByRole("region", { name: "Nuevos" });
  await expect(nuevos.getByText("Prueba E2E")).toBeVisible();
  await nuevos.getByRole("button", { name: /A cocina/ }).first().click();
  await expect(page.getByRole("region", { name: "En cocina" }).getByText("Prueba E2E")).toBeVisible();
});

test("barbería: reserva con adelanto aparece en la agenda del dueño", async ({ page }) => {
  await irA(page, "/demos/barberia");
  const reserva = page.locator("#reserva");
  await reserva.getByRole("button", { name: /Taper fade/ }).click();
  await reserva.getByRole("button", { name: /Kevin/ }).click();
  await reserva.getByRole("radio", { name: "Hoy" }).click();
  await reserva.locator('[role="radio"][aria-label]:not([disabled])').first().click();
  await reserva.getByRole("button", { name: "Continuar" }).click();
  await reserva.getByLabel("Tu nombre").fill("Cliente E2E");
  await reserva.getByRole("button", { name: /adelanto/ }).click();
  await pagarConYape(page);
  await expect(page.getByText("¡Te esperamos, Cliente!")).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/barberia/dueno");
  await expect(page.getByRole("table").getByText("Cliente E2E")).toBeVisible();
});

test("discoteca: compra de Entradas en 2 toques genera el Pase y baja los cupos", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await expect(page.getByText("Quedan 18 de 60")).toBeVisible();
  await page.getByRole("button", { name: /Comprar Entrada/ }).click();
  await page.getByRole("button", { name: "Pagar S/ 70" }).click();
  await pagarConYape(page);

  const pase = page.getByRole("dialog", { name: "Tu pase" });
  await expect(pase.getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });
  await pase.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByText("Quedan 16 de 60")).toBeVisible();

  await irA(page, "/demos/discoteca/dueno");
  await expect(page.getByText("44/60").first()).toBeVisible();
});

const ingresos = async (page: Page) => Number((await page.getByRole("definition").first().innerText()).replace(/[^\d]/g, ""));

test("discoteca: el Box se separa con un adelanto y el resto se paga en el local", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  const antes = await ingresos(page);

  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: "Pista", exact: true }).click();
  await page.getByRole("button", { name: /^Box P3, Silver/ }).click();
  await page.getByRole("button", { name: "Separar Box P3 con S/ 100" }).click();
  await pagarConYape(page);

  const pase = page.getByRole("dialog", { name: "Tu pase" });
  await expect(pase.getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });
  await expect(pase).toContainText("Adelanto pagado: S/ 100");
  await expect(pase).toContainText("Resto en el local: S/ 250");
  await pase.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByRole("button", { name: /^Box P3, Silver.*separado$/ })).toBeVisible();

  await irA(page, "/demos/discoteca/dueno");
  // La venta en vivo aparece cuando la página termina de leer el almacenamiento local.
  await expect.poll(() => ingresos(page)).toBe(antes + 100);
});

test("discoteca: la Vista del dueño separa las Entradas VIP de las General", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: /Comprar Entrada/ }).click();
  await page.getByRole("radio", { name: /VIP/ }).click();
  await page.getByRole("button", { name: "Pagar S/ 120" }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/discoteca/dueno");
  const cupos = page.getByRole("region", { name: "Cupos" });
  await expect(cupos.getByRole("listitem").filter({ hasText: "Entradas General" })).toContainText("42/60");
  await expect(cupos.getByRole("listitem").filter({ hasText: "Entradas VIP" })).toContainText("16/20");
});

test("discoteca: un Box de otra noche no cuenta en la Vista del dueño", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: "Vie 18" }).click();
  await page.getByRole("button", { name: "Pista", exact: true }).click();
  await page.getByRole("button", { name: /^Box P2, Silver/ }).click();
  await page.getByRole("button", { name: /^Separar Box P2/ }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/discoteca/dueno");
  await expect(page.getByRole("definition").filter({ hasText: /\/12$/ })).toHaveText("5/12");
  await expect(page.getByRole("region", { name: "Cupos" }).getByRole("listitem").filter({ hasText: "Box Silver" })).toContainText("2/6");
});

test("discoteca: el código impreso en el Pase es el mismo que lee el QR", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: /Comprar Entrada/ }).click();
  await page.getByRole("button", { name: "Pagar S/ 70" }).click();
  await pagarConYape(page);

  const pase = page.getByRole("dialog", { name: "Tu pase" });
  const qr = pase.getByRole("img", { name: /Código QR/ });
  await expect(qr).toBeVisible({ timeout: 10_000 });
  const impreso = (await pase.getByText(/^ORB-/).innerText()).trim();

  // Se lee el QR como lo haría la cámara de la puerta: píxeles de la imagen y jsQR.
  const { w, h, datos } = await qr.evaluate((img: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    return { w: c.width, h: c.height, datos: Array.from(ctx.getImageData(0, 0, c.width, c.height).data) };
  });
  const leido = jsQR(Uint8ClampedArray.from(datos), w, h);
  expect(leido?.data).toBe(impreso);
});

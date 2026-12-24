import jsQR from "jsqr";
import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// Recorre el ciclo completo de cada Demo: el Usuario final compra o reserva,
// y lo comprado aparece en la Vista del dueño.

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
  await nuevos
    .getByRole("button", { name: /A cocina/ })
    .first()
    .click();
  await expect(page.getByRole("region", { name: "En cocina" }).getByText("Prueba E2E")).toBeVisible();
});

test("brostería: la barra marca la categoría que se está viendo y vuelve a Combos arriba", async ({ page }) => {
  await irA(page, "/demos/brosteria");
  const barra = page.getByRole("navigation", { name: "Categorías de la carta" });
  const marcada = barra.locator("[aria-current]");
  await expect(marcada).toHaveText("Combos");
  await barra.getByRole("button", { name: "Extras" }).click();
  await expect(marcada).toHaveText("Extras");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(marcada).toHaveText("Combos");
});

// La barbería no abre los domingos: ese día "Hoy" está deshabilitado y se reserva para "Mañana". La fecha va fija para que
// el resultado no dependa del día en que corre la CI (PR #37).
const diasDeBarberia = [
  { nombre: "un lunes", fecha: "2026-12-21T12:00:00", dia: "Hoy", dondeSale: (page: Page) => page.getByRole("table") },
  { nombre: "un domingo", fecha: "2026-12-20T12:00:00", dia: "Mañana", dondeSale: (page: Page) => page.getByRole("main") },
];

for (const { nombre, fecha, dia, dondeSale } of diasDeBarberia) {
  test(`barbería: reserva con adelanto aparece en la agenda del dueño (${nombre})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(fecha));
    await irA(page, "/demos/barberia");
    const reserva = page.locator("#reserva");
    await reserva.getByRole("button", { name: /Taper fade/ }).click();
    await reserva.getByRole("button", { name: /Kevin/ }).click();
    if (dia === "Mañana") await expect(reserva.getByRole("radio", { name: "Hoy" })).toBeDisabled();
    // El primer día abierto ya viene elegido: un domingo no se puede reservar "Hoy".
    await expect(reserva.getByRole("radio", { name: dia })).toBeChecked();
    await reserva.getByRole("radio", { name: dia }).click();
    await reserva.locator('[role="radio"][aria-label]:not([disabled])').first().click();
    await reserva.getByRole("button", { name: "Continuar" }).click();
    await reserva.getByLabel("Tu nombre").fill("Cliente E2E");
    await reserva.getByRole("button", { name: /adelanto/ }).click();
    await pagarConYape(page);
    await expect(page.getByText("¡Te esperamos, Cliente!")).toBeVisible({ timeout: 10_000 });

    // Hoy la cita cae en la tabla del día; otro día, en las próximas citas.
    await irA(page, "/demos/barberia/dueno");
    await expect(dondeSale(page).getByText("Cliente E2E")).toBeVisible();
  });
}

test("barbería: al reservar otra vez hay que elegir una hora nueva", async ({ page }) => {
  await irA(page, "/demos/barberia");
  const reserva = page.locator("#reserva");
  await reserva.getByRole("button", { name: /Taper fade/ }).click();
  await reserva.getByRole("button", { name: /Kevin/ }).click();
  await reserva.locator('[role="radio"]:not([aria-label]):not([disabled])').last().click();
  await reserva.locator('[role="radio"][aria-label]:not([disabled])').first().click();
  await reserva.getByRole("button", { name: "Continuar" }).click();
  await reserva.getByLabel("Tu nombre").fill("Cliente E2E");
  await reserva.getByRole("button", { name: /adelanto/ }).click();
  await pagarConYape(page);
  await expect(page.getByText("¡Te esperamos, Cliente!")).toBeVisible({ timeout: 10_000 });
  // La hora anterior ya es de esa reserva: sin elegir otra no se puede seguir.
  await page.locator("#cortes").getByRole("button", { name: "Reservar Mid fade" }).click();
  await expect(reserva.getByRole("button", { name: "Continuar" })).toBeDisabled();
});

test("discoteca: compra de Entradas en 2 toques genera el Pase y baja los cupos", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await expect(page.getByText("Quedan 18 de 60")).toBeVisible();
  await page.getByRole("button", { name: /^Comprar Entrada desde/ }).click();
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
  await page.getByRole("button", { name: /^Comprar Entrada desde/ }).click();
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
  await page.getByRole("button", { name: "Sáb 9" }).click();
  await page.getByRole("button", { name: "Pista", exact: true }).click();
  await page.getByRole("button", { name: /^Box P2, Silver/ }).click();
  await page.getByRole("button", { name: /^Separar Box P2/ }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/discoteca/dueno");
  await expect(page.getByRole("definition").filter({ hasText: /\/12$/ })).toHaveText("5/12");
  await expect(page.getByRole("region", { name: "Cupos" }).getByRole("listitem").filter({ hasText: "Box Silver" })).toContainText("2/6");
});

// Ticket #6: la Vista del dueño muestra cualquier Evento, elegido con los mismos chips de la portada.
const cupo = (page: Page, nombre: string) => page.getByRole("region", { name: "Cupos" }).getByRole("listitem").filter({ hasText: nombre });

test("discoteca: una Entrada VIP de otro Evento sube su Cupo solo en la Vista del dueño de ese Evento", async ({ page }) => {
  await irA(page, "/demos/discoteca/ano-nuevo");
  await page
    .getByRole("button", { name: /^Comprar Entrada desde/ })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByRole("radio", { name: /VIP/ }).click();
  await page.getByRole("button", { name: "Pagar S/ 280" }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/discoteca/dueno");
  // Por defecto, el Evento inicial (Noche Neón): no cambia nada.
  await expect(page.getByRole("button", { name: "Sáb 26" })).toHaveAttribute("aria-pressed", "true");
  await expect(cupo(page, "Entradas VIP")).toContainText("14/20");

  await page.getByRole("button", { name: "Jue 31" }).click();
  await expect(cupo(page, "Entradas VIP")).toContainText("11/30");
  await expect(cupo(page, "Entradas General")).toContainText("38/120");
});

const cifra = async (page: Page, nombre: string) =>
  Number(
    (
      await page
        .locator("dl > div")
        .filter({ has: page.getByRole("term").getByText(nombre, { exact: true }) })
        .getByRole("definition")
        .innerText()
    ).replace(/[^\d]/g, ""),
  );

test("discoteca: un Box suma a los Ingresos solo su Adelanto y el resto queda por cobrar en el local", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  const ingresosAntes = await cifra(page, "Ingresos");
  const restoAntes = await cifra(page, "Resto por cobrar en el local");

  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: "Mezzanine VIP", exact: true }).click();
  await page.getByRole("button", { name: /^Box M2, Gold/ }).click();
  await page.getByRole("button", { name: "Separar Box M2 con S/ 150" }).click();
  await pagarConYape(page);
  await expect(page.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  await irA(page, "/demos/discoteca/dueno");
  // Box Gold: S/ 600, se separa con S/ 150 y quedan S/ 450 por cobrar en el local.
  await expect.poll(() => cifra(page, "Ingresos")).toBe(ingresosAntes + 150);
  await expect.poll(() => cifra(page, "Resto por cobrar en el local")).toBe(restoAntes + 450);
});

// Lo vendido de ejemplo en cada Evento antes de que llegue el Usuario final (General contra su Cupo).
const generalDeEjemplo = [
  { chip: "Sáb 9", general: "51/60" },
  { chip: "Sáb 26", general: "42/60" },
  { chip: "Vie 25", general: "20/60" },
  { chip: "Jue 31", general: "38/120" },
];
const ventasDeLaLista = (page: Page) => page.getByRole("region", { name: "Últimas ventas" }).getByRole("listitem");

test("discoteca: cada Evento muestra sus propias ventas de ejemplo en la Vista del dueño", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  const listas: string[] = [];
  for (const { chip, general } of generalDeEjemplo) {
    await page.getByRole("button", { name: chip }).click();
    await expect(cupo(page, "Entradas General")).toContainText(general);
    await expect(ventasDeLaLista(page).first()).toBeVisible();
    listas.push((await ventasDeLaLista(page).allInnerTexts()).join("|"));
  }
  expect(new Set(listas).size).toBe(4);
});

test("discoteca: las ventas de ejemplo de Box suman su Adelanto, no el precio completo", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  for (const { chip } of generalDeEjemplo) {
    await page.getByRole("button", { name: chip }).click();
    const boxes = ventasDeLaLista(page).filter({ hasText: /^Box / });
    await expect(boxes.first()).toBeVisible();
    // Adelantos: Silver S/ 100, Gold S/ 150, Black S/ 300 (precios completos: 350, 600, 1100).
    for (const texto of await boxes.allInnerTexts()) expect(texto).toMatch(/S\/ (100|150|300)$/);
  }
});

// Ticket #23: la Vista del dueño recibe ventas de ejemplo en vivo, marcadas «Ejemplo».
// El reloj de la página se adelanta en vez de esperar de verdad.
test("discoteca: en la Vista del dueño llega una venta de ejemplo y suben los Ingresos", async ({ page }) => {
  await page.clock.install();
  await irA(page, "/demos/discoteca/dueno");
  const antes = await cifra(page, "Ingresos");
  await expect(ventasDeLaLista(page).filter({ hasText: "Ejemplo" })).toHaveCount(0);

  await page.clock.fastForward(20_000);
  await expect(ventasDeLaLista(page).first()).toContainText("Ejemplo");
  await expect.poll(() => cifra(page, "Ingresos")).toBeGreaterThan(antes);
});

test("discoteca: una compra en la portada llega a la Vista del dueño encima de las de ejemplo y sin su marca", async ({
  page,
  context,
}) => {
  // Las dos pantallas de la demo a la vez: el dueño mira y el Usuario final compra en otra pestaña.
  await page.clock.install();
  await irA(page, "/demos/discoteca/dueno");
  await page.clock.fastForward(20_000);
  await expect(ventasDeLaLista(page).first()).toContainText("Ejemplo");
  const antes = await cifra(page, "Ingresos");
  const simuladaPrevia = await ventasDeLaLista(page).first().innerText();

  // Mientras se paga en la otra pestaña el reloj sigue y puede llegar otra venta de ejemplo:
  // por eso se busca la venta de la web por su marca, no por ser la primera de la lista.
  const portada = await context.newPage();
  await irA(portada, "/demos/discoteca");
  await portada.getByRole("button", { name: /^Comprar Entrada desde/ }).click();
  await portada.getByRole("button", { name: "Pagar S/ 70" }).click();
  await pagarConYape(portada);
  await expect(portada.getByRole("dialog", { name: "Tu pase" }).getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });

  const web = ventasDeLaLista(page).filter({ hasText: "Web" });
  await expect(web).toHaveCount(1);
  await expect(web).not.toContainText("Ejemplo");
  await expect(web).toContainText("S/ 70");
  const textos = await ventasDeLaLista(page).allInnerTexts();
  expect(textos.indexOf(await web.innerText())).toBeLessThan(textos.indexOf(simuladaPrevia));
  await expect.poll(() => cifra(page, "Ingresos")).toBeGreaterThanOrEqual(antes + 70);
});

test("discoteca: las ventas de ejemplo llenan el Evento sin pasar ningún Cupo ni repetir un Box", async ({ page }) => {
  await page.clock.install();
  await irA(page, "/demos/discoteca/dueno");
  // Salsa Brava ya tiene las VIP agotadas (20/20) y 6 de 12 Boxes separados.
  await page.getByRole("button", { name: "Sáb 9" }).click();
  await expect(cupo(page, "Entradas VIP")).toContainText("20/20");
  // Cada salto dispara al menos una venta: 30 bastan para llenar lo que queda.
  for (let i = 0; i < 30; i++) await page.clock.fastForward(15_000);

  await expect(cupo(page, "Entradas General")).toContainText("60/60");
  await expect(cupo(page, "Entradas VIP")).toContainText("20/20");
  await expect(cupo(page, "Box Silver")).toContainText("6/6");
  await expect(cupo(page, "Box Gold")).toContainText("4/4");
  await expect(cupo(page, "Box Black")).toContainText("2/2");
  await expect(page.getByRole("definition").filter({ hasText: /\/12$/ })).toHaveText("12/12");
});

// Decisión 132: ninguna cifra sube, baja ni rueda. Se mira con movimiento normal, que es donde se vería.
for (const demo of ["discoteca", "brosteria", "barberia"]) {
  test(`las cifras de la Vista del dueño cambian sin animación (${demo})`, async ({ page }) => {
    // Sin el Plano 3D: aquí solo se miran cifras, y pintado por CPU deja la página sin turno para la venta.
    await page.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 }));
    await page.clock.install();
    await irA(page, `/demos/${demo}/dueno`, { conMovimiento: true });
    const cifras = page.locator("dl").first();
    await expect(cifras.getByRole("definition").first()).toHaveText(/\d/);
    const animaciones = () => cifras.evaluate((el) => el.getAnimations({ subtree: true }).length);
    expect(await animaciones()).toBe(0);
    expect(
      await cifras.evaluate((el) => [...el.querySelectorAll("dd, dd *")].filter((x) => getComputedStyle(x).opacity !== "1").length),
    ).toBe(0);
    if (demo !== "discoteca") return;
    // Llega una venta de ejemplo: la cifra nueva aparece de una vez.
    const antes = await cifras.innerText();
    await page.clock.fastForward(10_400);
    await expect.poll(() => cifras.innerText()).not.toBe(antes);
    expect(await animaciones()).toBe(0);
  });
}

test("discoteca: el código impreso en el Pase es el mismo que lee el QR", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: /^Comprar Entrada desde/ }).click();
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

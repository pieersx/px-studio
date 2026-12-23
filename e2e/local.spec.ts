import { expect, test, type Page } from "@playwright/test";
import { irA } from "./ayudantes";

// Ronda 20: el Plano en 3D, la cabecera, el pie y la Vista del dueño con su local.

// Las máquinas de la CI pintan sin tarjeta gráfica y el Plano, a propósito, ahí se queda en dibujo. Para probar el 3D
// se quita solo esa condición. La maqueta se pinta a un cuarto de definición: por CPU y a tamaño completo ahoga la máquina.
async function sinExigirGrafica(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "devicePixelRatio", { get: () => 0.25 });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, opciones?: object) {
      return original.call(this, tipo, tipo.startsWith("webgl") ? { ...opciones, failIfMajorPerformanceCaveat: false } : opciones);
    } as typeof original;
  });
}
// Dos maquetas pintadas por CPU a la vez dejan sin turno a las demás pruebas (retro del PR 43): se turnan, también entre
// dispositivos.
const POR_TURNO = { lock: "maqueta-3d" };
const lienzo = (page: Page) => page.getByRole("group", { name: /^Plano de Órbita/ }).locator("canvas");

test("el Plano pasa a 3D al acercarse y tocar un Box abre su paquete", POR_TURNO, async ({ page }) => {
  test.setTimeout(60_000);
  await sinExigirGrafica(page);
  await irA(page, "/demos/discoteca", { conMovimiento: true });
  await expect(lienzo(page)).toHaveCount(0);
  await page.locator("#boxes").scrollIntoViewIfNeeded();
  await expect(lienzo(page)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: /^Box [PMT]\d,/ })).toHaveCount(12);
  // De lejos, las 12 etiquetas son la única excepción a los 44 px (decisión 111); al acercarse a una zona ya no hay ninguna.
  const chicas = page.locator("button[data-fuera-44px]");
  await expect(chicas).toHaveCount(12);
  await page.locator("#boxes").getByRole("button", { name: "Terraza" }).click();
  await expect(chicas).toHaveCount(0);
  // El Box se elige con el teclado: el lienzo no se puede leer, pero sus botones sí.
  await page.getByRole("button", { name: /^Box T1, Black/ }).press("Enter");
  await expect(page.getByRole("button", { name: "Separar Box T1 con S/ 300" })).toBeVisible();
});

test("después de girar el local, un Box se sigue eligiendo con el teclado", POR_TURNO, async ({ page, isMobile }) => {
  test.skip(isMobile, "El arrastre con mouse y el teclado son de PC.");
  test.setTimeout(60_000);
  await sinExigirGrafica(page);
  await irA(page, "/demos/discoteca", { conMovimiento: true });
  await page.locator("#boxes").scrollIntoViewIfNeeded();
  await expect(lienzo(page)).toBeVisible({ timeout: 20_000 });
  const caja = (await lienzo(page).boundingBox())!;
  const y = caja.y + caja.height * 0.5;
  await page.mouse.move(caja.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(caja.x + 160, y, { steps: 6 });
  await page.mouse.up();
  await page.getByRole("button", { name: /^Box P1, Silver/ }).press("Enter");
  await expect(page.getByRole("button", { name: /^Separar Box P1/ })).toBeVisible();
});

test("con movimiento reducido el Plano se queda en dibujo", async ({ page }) => {
  await sinExigirGrafica(page);
  await irA(page, "/demos/discoteca");
  await page.locator("#boxes").scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  await expect(lienzo(page)).toHaveCount(0);
  await expect(page.locator("g.box-plano")).toHaveCount(12);
});

test("la cabecera sigue a la vista y lleva a Cómo llegar", async ({ page, isMobile }) => {
  await irA(page, "/demos/discoteca");
  if (isMobile) await page.getByRole("button", { name: "Menú" }).click();
  await page.getByRole("link", { name: "Cómo llegar" }).click();
  await expect(page.getByRole("heading", { name: "NOS VEMOS EN LA PISTA" })).toBeInViewport();
  await expect(page.getByRole("link", { name: /volver al inicio/ })).toBeInViewport();
  await expect(page.locator("#local")).toContainText("Mayores de 18 años");
});

test("la Vista del dueño muestra quién separó un Box y cuánto falta cobrarle", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  const boxes = page.getByRole("region", { name: "Boxes de la noche" });
  await expect(boxes).toContainText("7 BOXES LIBRES");
  await boxes.getByRole("button", { name: "Terraza", exact: true }).click();
  await boxes.getByRole("button", { name: /^Box T2, Black/ }).click();
  await expect(boxes.getByRole("heading", { name: "BOX T2" })).toBeVisible();
  // Black: S/ 1100, con S/ 300 de Adelanto.
  await expect(boxes).toContainText("S/ 800");
});

test("tocar un flyer en la Vista del dueño abre las ventas de esa noche", async ({ page }) => {
  await irA(page, "/demos/discoteca/dueno");
  await page.getByRole("button", { name: /^Ventas de Año Nuevo/ }).click();
  await expect(page.getByRole("button", { name: "Jue 31" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Cupos" })).toContainText("38/120");
});

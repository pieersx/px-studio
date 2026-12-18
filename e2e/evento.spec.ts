import { expect, test, type Page } from "@playwright/test";
import { irA } from "./ayudantes";

// Ronda 9: el color de cada Evento pinta la página, se cambia deslizando o con flechas
// y cada Evento tiene su propio link con la vista previa de su flyer.

const comprar = (page: Page) => page.getByRole("button", { name: /^Comprar Entrada/ }).filter({ visible: true }).first();
const fondo = (page: Page) => comprar(page).evaluate((el) => getComputedStyle(el).backgroundColor);

test("el color del flyer pinta el botón de compra y cambia con el Evento", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  await expect.poll(() => fondo(page)).toBe("rgb(255, 46, 147)"); // Noche Neón: fucsia
  await page.getByRole("button", { name: "Mié 31" }).click();
  await expect.poll(() => fondo(page)).toBe("rgb(255, 230, 0)"); // Año Nuevo: amarillo
  await expect(page).toHaveURL(/\/demos\/discoteca\/ano-nuevo$/);
});

test("deslizar el flyer pasa al Evento siguiente", async ({ page }) => {
  await irA(page, "/demos/discoteca");
  const caja = (await page.getByRole("article", { name: /^Flyer de NOCHE NEÓN/ }).boundingBox())!;
  const y = caja.y + caja.height / 2;
  await page.mouse.move(caja.x + caja.width * 0.8, y);
  await page.mouse.down();
  await page.mouse.move(caja.x + caja.width * 0.5, y, { steps: 6 });
  await page.mouse.move(caja.x + caja.width * 0.15, y, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PERREO NAVIDEÑO");
});

test("las flechas del teclado cambian de Evento", async ({ page, isMobile }) => {
  test.skip(isMobile, "Las flechas son para PC (decisión 69); en celular se desliza.");
  await irA(page, "/demos/discoteca");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("SALSA BRAVA");
  await expect(page).toHaveURL(/\/demos\/discoteca\/salsa-brava$/);
});

test("el link de un Evento abre esa noche con la vista previa de su flyer", async ({ page }) => {
  await irA(page, "/demos/discoteca/ano-nuevo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("AÑO NUEVO");
  await expect(page.getByRole("button", { name: "Mié 31" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-anio\.jpg$/);
  await expect(page).toHaveTitle(/Año Nuevo/);
});

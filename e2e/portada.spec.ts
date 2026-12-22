import { expect, test } from "@playwright/test";
import { irA } from "./ayudantes";

// Las capturas de las Demos cambian de nombre al renovarse: ninguna referencia vieja puede quedar en la portada.
test("todas las imágenes de la portada cargan", async ({ page }) => {
  await irA(page, "/");
  const imagenes = page.locator("main img");
  // En PC, 3 celulares arriba (en celular, 1) y, por cada Demo, un celular y un navegador que se cargan al bajar.
  await page.locator("#trabajo").scrollIntoViewIfNeeded();
  await expect.poll(() => imagenes.count()).toBeGreaterThanOrEqual(7);
  for (const img of await imagenes.all()) {
    await img.scrollIntoViewIfNeeded();
    const src = await img.getAttribute("src");
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { message: `${src}` }).toBe(true);
  }
});

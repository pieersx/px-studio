import { expect, test, type Page } from "@playwright/test";
import { irA } from "./ayudantes";

const hero = (page: Page) => page.locator("section.hero");
const rubro = (page: Page, nombre: string) => hero(page).getByRole("button", { name: nombre });

// La CI pinta sin tarjeta gráfica: se quita solo esa condición, a un cuarto de definición.
const sinPedirTarjeta = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(window, "devicePixelRatio", { get: () => 0.25 });
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 });
    const original = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (this: Worker, orden: object, traspaso: Transferable[]) {
      return original.call(this, { ...orden, porSoftware: true }, { transfer: traspaso });
    } as typeof original;
  });

// Las capturas de las Demos cambian de nombre al renovarse: ninguna referencia vieja puede quedar en la portada.
test("todas las imágenes de la portada cargan", async ({ page, isMobile }) => {
  await irA(page, "/");
  const imagenes = page.locator("main img");
  // Los 2 celulares, Don Lucho, los cortes, los 4 flyers, la tableta y «Ponle tu nombre».
  expect(await imagenes.count()).toBeGreaterThanOrEqual(13);
  let ocultas = 0;
  for (const img of await imagenes.all()) {
    if (!(await img.isVisible())) {
      ocultas++;
      continue;
    }
    await img.scrollIntoViewIfNeeded();
    const src = await img.getAttribute("src");
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { message: `${src}` }).toBe(true);
  }
  // En celular la portada esconde 2; en PC se ven todas.
  expect(ocultas, "imágenes ocultas a propósito").toBe(isMobile ? 2 : 0);
});

test("al tocar un Rubro, la portada cambia de palabra, de Demo y de aviso", async ({ page }) => {
  await irA(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu pollería vende mientras tú atiendes.");
  // Ida y vuelta por los tres: el segundo cambio es el que rompía la página si el 3D dejaba algo a medias.
  for (const [boton, ruta, aviso] of [
    ["barbería", "/demos/barberia", "Nueva reserva"],
    ["discoteca", "/demos/discoteca", "Box P3 separado"],
    ["pollería", "/demos/brosteria", "Nuevo pedido"],
  ]) {
    const antes = await rubro(page, boton).boundingBox();
    await rubro(page, boton).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Tu ${boton} vende mientras tú atiendes.`);
    await expect(rubro(page, boton)).toHaveAttribute("aria-pressed", "true");
    await expect(hero(page).getByRole("link", { name: "Probar la demo" })).toHaveAttribute("href", ruta);
    await expect(hero(page)).toContainText(aviso);
    // Los botones no se mueven de debajo del dedo.
    expect(Math.abs((await rubro(page, boton).boundingBox())!.y - antes!.y)).toBeLessThanOrEqual(1);
  }
});

test("un segundo toque mientras crece el color también cuenta", async ({ page }) => {
  await irA(page, "/", { conMovimiento: true });
  // Toques en el punto de la pantalla, como un dedo: click() espera a que nada tape el botón y no vería el fallo.
  const tocar = async (nombre: string) => {
    const r = (await rubro(page, nombre).boundingBox())!;
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  };
  await tocar("barbería");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("barbería");
  await tocar("discoteca");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("discoteca");
});

// Comparte turno con el Plano: dos escenas pintadas por CPU a la vez ahogan la máquina.
test("los celulares pasan a 3D y siguen vivos tras cambiar de Rubro", { lock: "maqueta-3d" }, async ({ page, browserName }) => {
  test.setTimeout(60_000);
  const errores: string[] = [];
  let motivo = "todavía no avisó";
  page.on("console", (m) => {
    if (m.text().startsWith("Portada sin 3D")) motivo = m.text();
  });
  page.on("pageerror", (e) => errores.push(e.message));
  await sinPedirTarjeta(page);
  await irA(page, "/", { conMovimiento: true });
  const lienzo = page.getByTestId("celulares-3d");
  // El WebKit de la CI (Linux) no da WebGL dentro de un worker: ahí se exige el respaldo, las imágenes y sin errores.
  if (browserName === "webkit") {
    await expect.poll(() => motivo, { timeout: 20_000 }).toContain("sin tarjeta gráfica");
    await rubro(page, "barbería").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("barbería");
    await expect(lienzo).toHaveCSS("opacity", "0");
    await expect(page.locator(".celulares img").first()).toBeVisible();
    return expect(errores).toEqual([]);
  }
  await expect(lienzo)
    .toHaveCSS("opacity", "1", { timeout: 20_000 })
    .catch((e) => {
      throw new Error(motivo, { cause: e });
    });
  for (const nombre of ["barbería", "discoteca", "pollería"]) {
    await rubro(page, nombre).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(nombre);
  }
  await expect(lienzo).toHaveCSS("opacity", "1");
  expect(errores).toEqual([]);
});

test("con movimiento reducido los celulares se quedan en imagen", async ({ page }) => {
  await sinPedirTarjeta(page); // si no, sin tarjeta gráfica pasaría siempre
  await irA(page, "/", { reposo: 4000 });
  await expect(page.getByTestId("celulares-3d")).toHaveCSS("opacity", "0");
  await expect(page.locator(".celulares img").first()).toBeVisible();
});

test("el nombre del negocio aparece en la app y viaja en el mensaje de WhatsApp", async ({ page }) => {
  await irA(page, "/");
  const cierre = page.locator("#tu-demo");
  await cierre.getByLabel("¿Cómo se llama tu negocio?").fill("Pollos El Tumbesino");
  await cierre.getByRole("button", { name: "barbería" }).click();
  await expect(page.getByTestId("nombre-en-la-demo")).toHaveText("Pollos El Tumbesino");
  const href = (await cierre.getByRole("link", { name: "Quiero mi demo gratis" }).getAttribute("href"))!;
  const texto = new URL(href).searchParams.get("text");
  expect(texto).toBe("Hola Piers, quiero mi demo gratis. Mi negocio es una barbería y se llama Pollos El Tumbesino.");
});

test("«Ponle tu nombre» recuerda el Rubro que se tocó arriba", async ({ page }) => {
  await irA(page, "/");
  await rubro(page, "barbería").click();
  const cierre = page.locator("#tu-demo");
  await expect(cierre.getByRole("button", { name: "barbería" })).toHaveAttribute("aria-pressed", "true");
  const enlace = cierre.getByRole("link", { name: "Quiero mi demo gratis" });
  await expect(enlace).toHaveAttribute("href", new RegExp(encodeURIComponent("una barbería")));
  // Quien no tiene ninguno de los tres no debe mandar un mensaje falso.
  await cierre.getByRole("button", { name: "Otro" }).click();
  await expect(cierre.getByRole("button", { name: "barbería" })).toHaveAttribute("aria-pressed", "false");
  await expect(enlace).toHaveAttribute("href", new RegExp(encodeURIComponent("de otro rubro")));
});

test("un nombre largo no se sale del celular de muestra", async ({ page }) => {
  await irA(page, "/");
  const cierre = page.locator("#tu-demo");
  await cierre.getByLabel("¿Cómo se llama tu negocio?").fill("Electrodomésticos Huancayo");
  for (const nombre of ["pollería", "barbería", "discoteca"]) {
    await cierre.getByRole("button", { name: nombre }).click();
    const sobra = await page.getByTestId("nombre-en-la-demo").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(sobra, nombre).toBeLessThanOrEqual(1);
  }
});

test("lo que Google y WhatsApp leen de cada página existe", async ({ page, request }) => {
  for (const ruta of ["/", "/demos/brosteria", "/demos/barberia", "/demos/discoteca"]) {
    await irA(page, ruta);
    const imagen = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    const r = await request.get(new URL(imagen!).pathname);
    expect(r.headers()["content-type"], ruta).toContain("image/jpeg");
    expect((await page.locator('meta[name="description"]').getAttribute("content"))!.length, ruta).toBeGreaterThan(50);
  }
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/demos/barberia");
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  expect((await request.get("/no-existe")).status()).toBe(404);
});

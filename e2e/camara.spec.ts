import { expect, test, type Page } from "@playwright/test";
import { irA } from "./ayudantes";

// Cuando la cámara no abre (#8): el Modo puerta lo dice y deja al portero en el campo del código.

const resultado = (page: Page) => page.getByRole("status");

// Hace que getUserMedia falle con el error dado. En WebKit asignar `navigator.mediaDevices.getUserMedia = ...`
// no siempre se respeta (corre el real y se niega con NotAllowedError): se redefine en el prototipo y en la instancia.
const camaraFalla = (page: Page, nombre: string) =>
  page.addInitScript((nombreDelError) => {
    const falla = () => Promise.reject(new DOMException(nombreDelError, nombreDelError));
    for (const objetivo of [MediaDevices.prototype, navigator.mediaDevices]) {
      Object.defineProperty(objetivo, "getUserMedia", { configurable: true, writable: true, value: falla });
    }
  }, nombre);

test("modo puerta: si se niega el permiso de la cámara, lo dice y deja al portero en el campo del código", async ({ page }) => {
  await camaraFalla(page, "NotAllowedError");
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();

  await expect(page.locator("p[role=alert]")).toContainText("No diste permiso para usar la cámara");
  await expect(page.locator("p[role=alert]")).toContainText("escribe el código");
  await expect(page.getByRole("textbox", { name: "Código del Pase" })).toBeFocused();

  // El código a mano sigue funcionando.
  await page.getByRole("textbox", { name: "Código del Pase" }).fill("ORB-NEON1");
  await page.getByRole("button", { name: "Validar" }).click();
  await expect(resultado(page)).toContainText("Válido");
});

test("modo puerta: sin cámara en el equipo, lo dice y vuelve al campo del código", async ({ page }) => {
  await camaraFalla(page, "NotFoundError");
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("no tiene una cámara");
  await expect(page.getByRole("textbox", { name: "Código del Pase" })).toBeFocused();
});

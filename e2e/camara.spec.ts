import { expect, test, type Page } from "@playwright/test";
import { irA } from "./ayudantes";

// Cuando la cámara no abre (#8): el Modo puerta lo dice y deja al portero en el campo del código.

const resultado = (page: Page) => page.getByRole("status");

test("modo puerta: si se niega el permiso de la cámara, lo dice y deja al portero en el campo del código", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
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
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("none", "NotFoundError"));
  });
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("no tiene una cámara");
  await expect(page.getByRole("textbox", { name: "Código del Pase" })).toBeFocused();
});

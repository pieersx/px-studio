import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import QRCode from "qrcode";
import { irA } from "./ayudantes";

// El Modo puerta lee el QR con la cámara (#8). La cámara es la falsa de Chromium: un video con el QR del Pase.
// WebKit no tiene cámara falsa: la prueba en iPhone real es un paso humano (ver la PR).

const LADO = 320;
const FOTOGRAMAS = 5;

/** Un video .y4m (el formato que acepta la cámara falsa de Chromium) que muestra el QR de `texto`, en blanco y negro. */
function videoConQr(texto: string) {
  const qr = QRCode.create(texto, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const margen = 4;
  const modulo = Math.floor(LADO / (n + margen * 2));
  const inicio = Math.floor((LADO - n * modulo) / 2);
  const y = Buffer.alloc(LADO * LADO, 235);
  for (let fila = 0; fila < n; fila++)
    for (let col = 0; col < n; col++)
      if (qr.modules.get(fila, col))
        for (let dy = 0; dy < modulo; dy++)
          y.fill(
            16,
            (inicio + fila * modulo + dy) * LADO + inicio + col * modulo,
            (inicio + fila * modulo + dy) * LADO + inicio + (col + 1) * modulo,
          );
  const crominancia = Buffer.alloc((LADO * LADO) / 2, 128);
  const fotograma = Buffer.concat([Buffer.from("FRAME\n"), y, crominancia]);
  const archivo = join(mkdtempSync(join(tmpdir(), "qr-")), "pase.y4m");
  writeFileSync(
    archivo,
    Buffer.concat([Buffer.from(`YUV4MPEG2 W${LADO} H${LADO} F10:1 Ip A1:1 C420jpeg\n`), ...Array(FOTOGRAMAS).fill(fotograma)]),
  );
  return archivo;
}

const resultado = (page: Page) => page.getByRole("status");

test.skip(({ browserName }) => browserName !== "chromium", "WebKit no tiene cámara falsa");

test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      `--use-file-for-fake-video-capture=${videoConQr("ORB-NEON1")}`,
    ],
  },
});

test("modo puerta: lee el QR con la cámara, pausa mientras muestra el resultado y vuelve a leer (Válido y luego Ya usado)", async ({
  page,
}) => {
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.getByLabel("Cámara para leer el QR del Pase")).toBeVisible();

  // Mismo resultado que con el código escrito.
  await expect(resultado(page)).toContainText("Válido", { timeout: 10_000 });
  await expect(resultado(page)).toContainText("Entrada General · 4 personas");
  // La cámara sigue apuntando al mismo QR: tras la pausa lo vuelve a leer y ya está usado.
  await expect(resultado(page)).toContainText("Ya usado", { timeout: 15_000 });

  await page.getByRole("button", { name: "Cerrar la cámara" }).click();
  await expect(page.getByLabel("Cámara para leer el QR del Pase")).toBeHidden();
});

// Guarda el último flujo que entregó la cámara falsa, para comprobar que alguien lo apaga.
const espiarCamara = (page: Page, demoraMs = 0) =>
  page.addInitScript((demora) => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      configurable: true,
      value: async (pedido: MediaStreamConstraints) => {
        const flujo = await real(pedido);
        await new Promise((listo) => setTimeout(listo, demora));
        (window as unknown as { flujo: MediaStream }).flujo = flujo;
        return flujo;
      },
    });
  }, demoraMs);

const estadoDeLaCamara = (page: Page) =>
  page.evaluate(() => (window as unknown as { flujo?: MediaStream }).flujo?.getTracks()[0].readyState ?? "sin abrir");

test("modo puerta: salir de la pantalla mientras la cámara abre la deja apagada", async ({ page }) => {
  await espiarCamara(page, 2000);
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await page.getByRole("link", { name: "Vista del dueño" }).first().click();
  await expect(page).toHaveURL(/dueno/);
  await expect.poll(() => estadoDeLaCamara(page), { timeout: 10_000 }).toBe("ended");
});

test("modo puerta: si el video no arranca, la cámara se apaga", async ({ page }) => {
  await espiarCamara(page);
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("no", "AbortError"));
  });
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(page.locator("p[role=alert]")).toBeVisible();
  await expect.poll(() => estadoDeLaCamara(page)).toBe("ended");
});

test("modo puerta: el resultado de una lectura queda a la vista, con la cámara abierta", async ({ page }) => {
  // El alto útil de un iPhone 15 en Safari: el caso más bajo de los que se prueban.
  await page.setViewportSize({ width: 393, height: 659 });
  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Escanear con la cámara" }).click();
  await expect(resultado(page)).toContainText("Válido", { timeout: 10_000 });
  await expect(page.locator("[data-resultado]")).toBeInViewport({ ratio: 1 });
});

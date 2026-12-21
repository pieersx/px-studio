// El lector de QR del Modo puerta: abre la cámara trasera y lee con jsQR. Todo entra con import dinámico desde la
// pantalla del portero, así la portada de Órbita no carga ni la librería ni la cámara.

import { codigoDelQr } from "./camara";

export type Lector = {
  /** Deja de leer y congela la imagen (se muestra el resultado). */
  pausar(): void;
  /** Vuelve a leer. */
  reanudar(): void;
  /** Apaga la cámara. */
  cerrar(): void;
};

const ANCHO_MAX = 480;

/** Abre la cámara trasera en `video` y llama a `alLeer` con el texto de cada QR. Rechaza con el error de getUserMedia. */
export async function abrirLector(video: HTMLVideoElement, alLeer: (texto: string) => void): Promise<Lector> {
  const [{ default: jsQR }, flujo] = await Promise.all([
    import("jsqr"),
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }),
  ]);
  video.srcObject = flujo;
  await video.play();

  const lienzo = document.createElement("canvas");
  const ctx = lienzo.getContext("2d", { willReadFrequently: true })!;
  let leyendo = true;
  let abierto = true;

  function mirar() {
    if (!abierto) return;
    if (leyendo && video.videoWidth > 0) {
      const escala = Math.min(1, ANCHO_MAX / video.videoWidth);
      lienzo.width = Math.round(video.videoWidth * escala);
      lienzo.height = Math.round(video.videoHeight * escala);
      ctx.drawImage(video, 0, 0, lienzo.width, lienzo.height);
      const imagen = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
      const qr = jsQR(imagen.data, imagen.width, imagen.height, { inversionAttempts: "dontInvert" });
      const codigo = qr && codigoDelQr(qr.data);
      if (codigo) {
        leyendo = false;
        alLeer(codigo);
      }
    }
    // ~10 lecturas por segundo bastan para un QR y no calientan el celular.
    setTimeout(() => requestAnimationFrame(mirar), 100);
  }
  mirar();

  return {
    pausar() {
      leyendo = false;
      video.pause();
    },
    reanudar() {
      void video.play();
      leyendo = true;
    },
    cerrar() {
      abierto = false;
      leyendo = false;
      flujo.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    },
  };
}

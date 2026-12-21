// Lo que la cámara del Modo puerta decide sin tocar el navegador: por qué falló y qué se le dice al portero.

export type MotivoDeFalla = "permiso" | "sinCamara" | "ocupada" | "sinSoporte" | "otra";

/** El error de getUserMedia, traducido a lo que le pasó al portero. */
export function motivoDeFalla(error: unknown): MotivoDeFalla {
  const nombre = error instanceof Error ? error.name : "";
  switch (nombre) {
    case "NotAllowedError":
    case "SecurityError":
      return "permiso";
    case "NotFoundError":
    case "OverconstrainedError":
      return "sinCamara";
    case "NotReadableError":
      return "ocupada";
    case "TypeError":
      return "sinSoporte";
    default:
      return "otra";
  }
}

export function mensajeDeFalla(motivo: MotivoDeFalla): string {
  switch (motivo) {
    case "permiso":
      return "No diste permiso para usar la cámara. Actívalo en los ajustes del navegador o escribe el código del Pase.";
    case "sinCamara":
      return "Este equipo no tiene una cámara que se pueda usar. Mientras tanto, escribe el código del Pase.";
    case "ocupada":
      return "La cámara la está usando otra aplicación. Ciérrala y vuelve a intentar, o escribe el código del Pase.";
    case "sinSoporte":
      return "Este navegador no deja leer QR con la cámara. Mientras tanto, escribe el código del Pase.";
    case "otra":
      return "No se pudo abrir la cámara. Mientras tanto, escribe el código del Pase.";
  }
}

/** Lo que lee la cámara es el mismo código que se escribe a mano: el texto del QR, o nada si vino vacío. */
export const codigoDelQr = (texto: string) => texto.trim() || null;

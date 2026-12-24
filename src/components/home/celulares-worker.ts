// El 3D de la portada en su propio hilo: armar la escena y compilar sus materiales tarda, y aquí no traba la página.
import type { EscenaDeCelulares, Pantallas } from "./celulares-escena";

export type Abrir = {
  tipo: "abrir";
  canvas: OffscreenCanvas;
  densidad: number;
  ancho: number;
  alto: number;
  pantallas: Pantallas;
  /** Acepta pintar sin tarjeta gráfica. Solo lo encienden las pruebas: por software iría a tirones. */
  porSoftware?: boolean;
};
export type Orden =
  | Abrir
  | { tipo: "mostrar"; pantallas: Pantallas }
  | { tipo: "girar"; radianes: number }
  | { tipo: "soltar" }
  | { tipo: "mirar"; x: number; y: number }
  | { tipo: "medir"; ancho: number; alto: number }
  | { tipo: "andar"; si: boolean };
/** `lista`: ya se pintó el primer cuadro. Con `motivo`: no se pudo o se perdió; se quedan las imágenes. */
export type Aviso = "lista" | { motivo: string };

// `failIfMajorPerformanceCaveat` no basta: Chrome deja pasar el que pinta por CPU (SwiftShader). Se mira quién pinta.
const POR_CPU = /swiftshader|llvmpipe|softpipe|software|basic render/i;
function pintaPorCPU(gl: WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return POR_CPU.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

const avisar = (a: Aviso) => postMessage(a);
let escena: Promise<EscenaDeCelulares> | null = null;

async function abrir({ canvas, densidad, ancho, alto, pantallas, porSoftware }: Abrir) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: !porSoftware,
  });
  if (!context || (!porSoftware && pintaPorCPU(context))) throw new Error("sin tarjeta gráfica");
  canvas.addEventListener("webglcontextlost", () => avisar({ motivo: "se perdió el contexto" }));
  const { crearEscena } = await import("./celulares-escena");
  const e = await crearEscena({ canvas, context, densidad }, pantallas);
  e.medir(ancho, alto);
  return e;
}

addEventListener("message", ({ data }: MessageEvent<Orden>) => {
  if (data.tipo === "abrir") {
    escena = abrir(data);
    escena.then(
      () => avisar("lista"),
      (e) => avisar({ motivo: String(e) }),
    );
    return;
  }
  // Lo que llega mientras la escena carga espera su turno, en orden. Si no abrió, no hay nada que mover.
  escena?.then(
    (e) => {
      if (data.tipo === "mostrar") return e.mostrar(data.pantallas).catch(() => {}); // sin la captura nueva se queda la anterior
      if (data.tipo === "girar") e.girar(data.radianes);
      else if (data.tipo === "soltar") e.soltar();
      else if (data.tipo === "mirar") e.mirar(data.x, data.y);
      else if (data.tipo === "medir") e.medir(data.ancho, data.alto);
      else e.andar(data.si);
    },
    () => {},
  );
});

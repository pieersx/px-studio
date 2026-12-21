// La validación del Modo puerta: una función pura que no sabe nada de pantallas ni de localStorage.

import { codigoPase, conUsada, eventoDe, personasDe, type UsadosPorId } from "./cuentas";
import { noches, ventasEjemplo, type Noche, type Venta } from "./data";

/** Lo que dice el Modo puerta de un código: un Pase bueno, usado, de otro Evento, o que no existe. */
export type ResultadoPuerta =
  | { resultado: "valido"; venta: Venta }
  | { resultado: "usado"; venta: Venta; hora: string }
  | { resultado: "otroEvento"; venta: Venta; noche: Noche }
  | { resultado: "noExiste" };

/** Todos los Pases que la puerta conoce: los de ejemplo y los comprados en este navegador, con la hora de uso de cada uno. */
export const todasLasVentas = (enVivo: Venta[], usados: UsadosPorId): Venta[] =>
  [...ventasEjemplo, ...enVivo].map((v) => conUsada(v, usados));

/** El código como lo escribe un portero: minúsculas, espacios de más y con o sin "ORB-". Queda el id de la Venta. */
export const normalizarCodigo = (escrito: string) => escrito.replace(/\s+/g, "").toUpperCase().replace(/^ORB-/, "");

export function validarPase(escrito: string, noche: Noche, ventas: Venta[]): ResultadoPuerta {
  const id = normalizarCodigo(escrito);
  const venta = id && ventas.find((v) => codigoPase(v) === `ORB-${id}`);
  if (!venta) return { resultado: "noExiste" };
  if (eventoDe(venta) !== noche.id) return { resultado: "otroEvento", venta, noche: noches.find((n) => n.id === eventoDe(venta))! };
  if (venta.usada) return { resultado: "usado", venta, hora: venta.usada };
  return { resultado: "valido", venta };
}

/** Lo que cubre un Pase, como lo lee el portero: "Entrada General · 2 personas" o "Box Gold M1 · 10 personas". */
export function cubreElPase(venta: Venta) {
  const personas = personasDe(venta);
  const quien = `${personas} ${personas === 1 ? "persona" : "personas"}`;
  return venta.tipo === "box" ? `${venta.detalle} ${venta.box} · ${quien}` : `Entrada ${venta.detalle} · ${quien}`;
}

// Las cuentas de un Evento viven aquí y solo aquí: la portada (Cupos y Plano), el Pase
// y la Vista del dueño leen el mismo resumen, hecho a partir de las ventas.

import { NOCHE_INICIAL, TIPOS_DE_ENTRADA, niveles, plano, tiposDeEntrada, ventasEjemplo, type Nivel, type Noche, type TipoEntrada, type Venta } from "./data";

/** El código del Pase: el mismo para el QR y para el texto impreso, así en la puerta se puede escanear o escribir a mano. */
export const codigoPase = (venta: Venta) => `ORB-${venta.id}`;

/** Lo que falta cobrar en el local: en un Box, su precio menos el Adelanto pagado; una Entrada se paga completa. */
export function restoPorCobrar(venta: Venta) {
  if (venta.tipo !== "box" || !venta.box) return 0;
  const box = plano.find((b) => b.id === venta.box);
  return box ? niveles[box.nivel].precio - venta.total : 0;
}

/** Las ventas de un Evento, de la más reciente a la más antigua: primero las de la web (en vivo), luego las de ejemplo. */
export function ventasDelEvento(noche: Noche, enVivo: Venta[]): Venta[] {
  // Las ventas guardadas antes de que cada venta tuviera su Evento cuentan para el Evento inicial.
  const delEvento = (v: Venta) => (v.noche ?? NOCHE_INICIAL) === noche.id;
  return [...enVivo.filter(delEvento).reverse(), ...ventasEjemplo.filter(delEvento).reverse()];
}

export type Resumen = {
  ventas: Venta[];
  /** Ventas hechas en la web para este Evento. */
  ventasWeb: number;
  /** Lo cobrado: Entradas al precio pagado y Boxes solo por su Adelanto. */
  ingresos: number;
  /** Lo que queda por cobrar en el local (el resto de cada Box). */
  resto: number;
  entradas: { tipo: TipoEntrada; vendidas: number; cupo: number }[];
  boxes: { nivel: Nivel; vendidos: number; total: number }[];
  /** Ids de los Boxes ya separados. */
  ocupados: Set<string>;
};

export function resumenDelEvento(noche: Noche, enVivo: Venta[]): Resumen {
  const ventas = ventasDelEvento(noche, enVivo);
  const ocupados = new Set(ventas.flatMap((v) => (v.tipo === "box" && v.box ? [v.box] : [])));
  return {
    ventas,
    ventasWeb: ventas.filter((v) => v.live).length,
    ingresos: ventas.reduce((a, v) => a + v.total, 0),
    resto: ventas.reduce((a, v) => a + restoPorCobrar(v), 0),
    entradas: TIPOS_DE_ENTRADA.map((tipo) => ({
      tipo,
      vendidas: ventas.filter((v) => v.tipo === "entrada" && v.detalle === tiposDeEntrada[tipo].nombre).reduce((a, v) => a + v.cantidad, 0),
      cupo: noche[tipo].cupo,
    })),
    boxes: (Object.keys(niveles) as Nivel[]).map((nivel) => {
      const delNivel = plano.filter((b) => b.nivel === nivel);
      return { nivel, vendidos: delNivel.filter((b) => ocupados.has(b.id)).length, total: delNivel.length };
    }),
    ocupados,
  };
}

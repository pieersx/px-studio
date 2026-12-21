// Las cuentas de un Evento viven aquí y solo aquí: la portada (Cupos y Plano), el Pase
// y la Vista del dueño leen el mismo resumen, hecho a partir de las ventas.

import {
  NOCHE_INICIAL,
  TIPOS_DE_ENTRADA,
  niveles,
  nombres,
  plano,
  tiposDeEntrada,
  ventasEjemplo,
  type Nivel,
  type Noche,
  type TipoEntrada,
  type Venta,
} from "./data";

/** El código del Pase: el mismo para el QR y para el texto impreso, así en la puerta se puede escanear o escribir a mano. */
export const codigoPase = (venta: Venta) => `ORB-${venta.id}`;

/** La hora de una Venta como la muestran todas las listas: 24 horas, "20:17". */
export const horaDeVenta = (momento: Date) => momento.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** Lo que falta cobrar en el local: en un Box, su precio menos el Adelanto pagado; una Entrada se paga completa. */
export function restoPorCobrar(venta: Venta) {
  if (venta.tipo !== "box" || !venta.box) return 0;
  const box = plano.find((b) => b.id === venta.box);
  return box ? niveles[box.nivel].precio - venta.total : 0;
}

/**
 * Las ventas de un Evento, de la más reciente a la más antigua: primero las en vivo (de la web y
 * las simuladas, por orden de llegada), luego las de ejemplo de antes de abrir la Demo.
 */
export function ventasDelEvento(noche: Noche, enVivo: Venta[], usados: UsadosPorId = {}): Venta[] {
  const delEvento = (v: Venta) => eventoDe(v) === noche.id;
  const porLlegada = enVivo.filter(delEvento).sort((a, b) => (a.momento ?? 0) - (b.momento ?? 0));
  return [...porLlegada.reverse(), ...ventasEjemplo.filter(delEvento).reverse()].map((v) => conUsada(v, usados));
}

/** Pases usados por id de Venta: la hora en que cada uno se validó en la puerta. */
export type UsadosPorId = Record<string, string>;

/** El Evento de una Venta. Las guardadas antes de que cada venta tuviera su Evento cuentan para el Evento inicial. */
export const eventoDe = (v: Venta) => v.noche ?? NOCHE_INICIAL;

/** La Venta con la hora en que se usó su Pase, si se usó. */
export const conUsada = (v: Venta, usados: UsadosPorId): Venta => (usados[v.id] ? { ...v, usada: usados[v.id] } : v);

/** Las personas que cubre una Venta: las de sus Entradas, o las que caben en su Box. */
export const personasDe = (v: Venta) => v.cantidad;

/**
 * Una venta de ejemplo nueva para un Evento (decisión 113): una Entrada General o VIP, o el Adelanto
 * de un Box libre. Nunca pasa un Cupo ni toma un Box ya separado; null si el Evento ya está lleno.
 */
export function ventaSimulada(noche: Noche, enVivo: Venta[], ahora = new Date(), azar = Math.random): Venta | null {
  const { entradas, ocupados } = resumenDelEvento(noche, enVivo);
  const opciones = [
    ...entradas.filter((e) => e.vendidas < e.cupo).map((e) => ({ tipo: "entrada" as const, entrada: e })),
    ...plano.filter((b) => !ocupados.has(b.id)).map((box) => ({ tipo: "box" as const, box })),
  ];
  if (opciones.length === 0) return null;

  const elegida = opciones[Math.floor(azar() * opciones.length)];
  const comun = {
    id: Math.floor(azar() * 36 ** 5)
      .toString(36)
      .toUpperCase()
      .padStart(5, "0"),
    hora: horaDeVenta(ahora),
    metodo: azar() < 0.65 ? "Yape" : "Tarjeta",
    cliente: nombres[Math.floor(azar() * nombres.length)],
    noche: noche.id,
    simulada: true,
    momento: ahora.getTime(),
  };
  if (elegida.tipo === "box") {
    const nivel = niveles[elegida.box.nivel];
    return { ...comun, tipo: "box", detalle: `Box ${nivel.nombre}`, cantidad: nivel.personas, total: nivel.adelanto, box: elegida.box.id };
  }
  const { tipo, vendidas, cupo } = elegida.entrada;
  const cantidad = 1 + Math.floor(azar() * Math.min(4, cupo - vendidas));
  return { ...comun, tipo: "entrada", detalle: tiposDeEntrada[tipo].nombre, cantidad, total: cantidad * noche[tipo].precio };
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
  /** Personas que ya entraron por la puerta (su Pase está usado) contra las que tienen Pase en este Evento. */
  personas: { entraron: number; conPase: number };
};

export function resumenDelEvento(noche: Noche, enVivo: Venta[], usados: UsadosPorId = {}): Resumen {
  const ventas = ventasDelEvento(noche, enVivo, usados);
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
    personas: {
      entraron: ventas.filter((v) => v.usada).reduce((a, v) => a + personasDe(v), 0),
      conPase: ventas.reduce((a, v) => a + personasDe(v), 0),
    },
  };
}

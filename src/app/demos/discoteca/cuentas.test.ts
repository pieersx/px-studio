// Las reglas de dinero y de Cupos de la discoteca, sin navegador: corren con `bun test` en milisegundos.
// Lo que se ve en pantalla (la Vista del dueño, el Pase) lo siguen probando las e2e de Playwright.

import { describe, expect, test } from "bun:test";
import { resumenDelEvento, restoPorCobrar, ventaSimulada } from "./cuentas";
import { niveles, noches, plano, tiposDeEntrada, type Venta } from "./data";

const noche = noches[0];

const venta = (v: Partial<Venta>): Venta => ({
  id: "PRUEBA",
  hora: "22:00",
  tipo: "entrada",
  detalle: tiposDeEntrada.general.nombre,
  cantidad: 1,
  total: noche.general.precio,
  metodo: "Yape",
  cliente: "Prueba",
  noche: noche.id,
  live: true,
  momento: 1,
  ...v,
});

/** Un azar repetible: la misma semilla da siempre la misma serie de números entre 0 y 1. */
const azarConSemilla = (semilla: number) => () => {
  semilla = (Math.imul(semilla, 1_103_515_245) + 12_345) >>> 0;
  return semilla / 2 ** 32;
};

describe("restoPorCobrar", () => {
  test("un Box deja por cobrar en el local su precio menos el Adelanto pagado", () => {
    const box = plano.find((b) => b.nivel === "gold")!;
    const { precio, adelanto } = niveles.gold;
    expect(restoPorCobrar(venta({ tipo: "box", box: box.id, total: adelanto }))).toBe(precio - adelanto);
  });

  test("una Entrada se paga completa: no queda nada por cobrar", () => {
    expect(restoPorCobrar(venta({}))).toBe(0);
  });
});

describe("resumenDelEvento", () => {
  test("un Box suma a los Ingresos solo su Adelanto y el resto queda por cobrar", () => {
    const antes = resumenDelEvento(noche, []);
    const libre = plano.find((b) => b.nivel === "black" && !antes.ocupados.has(b.id))!;
    const { precio, adelanto } = niveles.black;

    const despues = resumenDelEvento(noche, [venta({ tipo: "box", box: libre.id, total: adelanto, detalle: "Box Black" })]);

    expect(despues.ingresos - antes.ingresos).toBe(adelanto);
    expect(despues.resto - antes.resto).toBe(precio - adelanto);
    expect(despues.ocupados.has(libre.id)).toBe(true);
  });

  test("una venta de otro Evento no cuenta en este", () => {
    const otra = noches.find((n) => n.id !== noche.id)!;
    const antes = resumenDelEvento(noche, []);
    const despues = resumenDelEvento(noche, [venta({ noche: otra.id, cantidad: 3 })]);
    expect(despues.ingresos).toBe(antes.ingresos);
    expect(despues.ventasWeb).toBe(0);
  });
});

describe("ventaSimulada", () => {
  // Varias series de azar distintas: cada una llena el Evento por otro camino (otras opciones, otras cantidades).
  test.each([1, 7, 42, 2026, 31_415])(
    "con la semilla %i nunca pasa un Cupo ni toma un Box ya separado, y al llenarse devuelve null",
    (semilla) => {
      const azar = azarConSemilla(semilla);
      const enVivo: Venta[] = [];
      for (let i = 0; i < 5_000; i++) {
        const nueva = ventaSimulada(noche, enVivo, new Date(2026, 11, 18, 22, 0, i), azar);
        if (!nueva) break;
        enVivo.push({ ...nueva, momento: i + 1 });

        const { entradas, ventas } = resumenDelEvento(noche, enVivo);
        for (const e of entradas) expect(e.vendidas).toBeLessThanOrEqual(e.cupo);
        // A propósito no se usa resumen.ocupados: se cuentan los Boxes de nuevo, por fuera de cuentas.ts.
        const boxes = ventas.flatMap((v) => (v.tipo === "box" && v.box ? [v.box] : []));
        expect(new Set(boxes).size).toBe(boxes.length);
      }

      const lleno = resumenDelEvento(noche, enVivo);
      for (const e of lleno.entradas) expect(e.vendidas).toBe(e.cupo);
      expect(lleno.ocupados.size).toBe(plano.length);
      expect(ventaSimulada(noche, enVivo, new Date(), azar)).toBeNull();
    },
  );
});

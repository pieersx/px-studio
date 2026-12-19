// Las reglas de dinero y de Cupos de la discoteca, sin navegador: corren con `bun test` en milisegundos.
// Lo que se ve en pantalla (la Vista del dueño, el Pase) lo siguen probando las e2e de Playwright.

import { describe, expect, test } from "bun:test";
import { resumenDelEvento, restoPorCobrar, ventaSimulada } from "./cuentas";
import { niveles, noches, plano, type Venta } from "./data";

const noche = noches[0];

const venta = (v: Partial<Venta>): Venta => ({
  id: "PRUEBA",
  hora: "22:00",
  tipo: "entrada",
  detalle: "General",
  cantidad: 1,
  total: noche.general.precio,
  metodo: "Yape",
  cliente: "Prueba",
  noche: noche.id,
  live: true,
  momento: 1,
  ...v,
});

/** Un azar fijo: siempre devuelve el mismo número, para que la venta simulada sea repetible. */
const azarFijo = (n: number) => () => n;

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
  test("nunca pasa un Cupo ni toma un Box ya separado, y devuelve null cuando el Evento está lleno", () => {
    const enVivo: Venta[] = [];
    let momento = 0;
    // Con el azar siempre arriba elige la última opción libre y compra lo más que puede: llena el Evento rápido.
    for (let i = 0; i < 500; i++) {
      const nueva = ventaSimulada(noche, enVivo, new Date(2026, 11, 18, 22, 0, i), azarFijo(0.99));
      if (!nueva) break;
      enVivo.push({ ...nueva, momento: ++momento });

      const { entradas, ventas } = resumenDelEvento(noche, enVivo);
      for (const e of entradas) expect(e.vendidas).toBeLessThanOrEqual(e.cupo);
      const boxes = ventas.flatMap((v) => (v.box ? [v.box] : []));
      expect(new Set(boxes).size).toBe(boxes.length);
    }

    const lleno = resumenDelEvento(noche, enVivo);
    for (const e of lleno.entradas) expect(e.vendidas).toBe(e.cupo);
    expect(lleno.ocupados.size).toBe(plano.length);
    expect(ventaSimulada(noche, enVivo, new Date(), azarFijo(0.5))).toBeNull();
  });
});

// La validación del Modo puerta, sin navegador: código escrito + Evento + ventas -> uno de cuatro resultados.

import { describe, expect, test } from "bun:test";
import { codigoPase, resumenDelEvento } from "./cuentas";
import { noches, plano, tiposDeEntrada, ventasEjemplo, type Venta } from "./data";
import { cubreElPase, normalizarCodigo, todasLasVentas, validarPase } from "./puerta";

const [perreo, neon] = noches;

const venta = (v: Partial<Venta>): Venta => ({
  id: "AB12C",
  hora: "22:00",
  tipo: "entrada",
  detalle: tiposDeEntrada.general.nombre,
  cantidad: 2,
  total: 2 * neon.general.precio,
  metodo: "Yape",
  cliente: "Prueba",
  noche: neon.id,
  live: true,
  momento: 1,
  ...v,
});

describe("normalizarCodigo", () => {
  test("pasa a mayúsculas, quita los espacios de más y acepta el código con o sin ORB-", () => {
    expect(normalizarCodigo("orb-ab12c")).toBe("AB12C");
    expect(normalizarCodigo("  ab12c ")).toBe("AB12C");
    expect(normalizarCodigo("ORB- AB 12C")).toBe("AB12C");
    expect(normalizarCodigo("AB12C")).toBe("AB12C");
  });
});

describe("validarPase", () => {
  const ventas = todasLasVentas([venta({})], {});

  test("un Pase del Evento sin usar es válido y dice qué cubre", () => {
    const r = validarPase("orb-ab12c", neon, ventas);
    expect(r.resultado).toBe("valido");
    if (r.resultado === "valido") expect(cubreElPase(r.venta)).toBe("Entrada General · 2 personas");
  });

  test("un Pase ya usado dice a qué hora se usó", () => {
    const usadas = todasLasVentas([venta({})], { AB12C: "23:41" });
    const r = validarPase("ORB-AB12C", neon, usadas);
    expect(r).toMatchObject({ resultado: "usado", hora: "23:41" });
  });

  test("un Pase de otro Evento dice para qué noche es", () => {
    const r = validarPase("ORB-AB12C", perreo, ventas);
    expect(r.resultado).toBe("otroEvento");
    if (r.resultado === "otroEvento") expect(r.noche.id).toBe(neon.id);
  });

  test("un código inventado, o vacío, no existe", () => {
    expect(validarPase("ORB-ZZZZZ", neon, ventas).resultado).toBe("noExiste");
    expect(validarPase("   ", neon, ventas).resultado).toBe("noExiste");
  });

  test("un Pase de otro Evento ya usado dice de qué noche es, no que se usó", () => {
    const usadas = todasLasVentas([venta({})], { AB12C: "23:41" });
    expect(validarPase("ORB-AB12C", perreo, usadas).resultado).toBe("otroEvento");
  });

  test("los códigos de las ventas de ejemplo también se validan", () => {
    const ejemplo = ventasEjemplo.find((v) => v.noche === neon.id)!;
    expect(validarPase(codigoPase(ejemplo), neon, todasLasVentas([], {})).resultado).toBe("valido");
  });

  test("una venta guardada antes de tener Evento cuenta para el Evento inicial", () => {
    const vieja = venta({ noche: undefined as unknown as string });
    expect(validarPase("ORB-AB12C", neon, todasLasVentas([vieja], {})).resultado).toBe("valido");
  });

  test("un Box cubre su nivel y sus personas", () => {
    const box = plano.find((b) => b.nivel === "gold")!;
    const v = venta({ tipo: "box", detalle: "Box Gold", cantidad: 10, box: box.id });
    expect(cubreElPase(v)).toBe(`Box Gold ${box.id} · 10 personas`);
    expect(cubreElPase(venta({ cantidad: 1 }))).toBe("Entrada General · 1 persona");
  });
});

describe("personas que entraron", () => {
  test("el resumen cuenta las personas de los Pases usados contra las que tienen Pase", () => {
    const antes = resumenDelEvento(neon, [venta({})]);
    const despues = resumenDelEvento(neon, [venta({})], { AB12C: "23:41" });
    expect(despues.personas.conPase).toBe(antes.personas.conPase);
    expect(despues.personas.entraron - antes.personas.entraron).toBe(2);
  });
});

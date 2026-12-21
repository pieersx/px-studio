"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { DoorOpen, RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import {
  C,
  KEY,
  KEY_USADOS,
  NOCHE_INICIAL,
  niveles,
  nombreDelEvento,
  noches,
  tiposDeEntrada,
  type Noche,
  type PaseUsado,
  type Venta,
} from "../data";
import { ChipsDeEvento } from "../chips";
import { resumenDelEvento, ventaSimulada } from "../cuentas";
import "./cifra.css";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE")}`;

/** Una cifra cuyos dígitos ruedan (cifra.css). Cada columna se identifica desde la derecha, así una cifra que gana un dígito no reinicia las demás. */
function Cifra({ texto }: { texto: string }) {
  const letras = [...texto];
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span className="cifra" aria-hidden style={{ "--n": letras.length } as CSSProperties}>
        {letras.map((c, i) => (
          <span key={letras.length - i}>
            {/\d/.test(c) ? (
              <span className="cifra-rueda" style={{ "--d": c } as CSSProperties} />
            ) : (
              <span className="cifra-signo" data-c={c} />
            )}
          </span>
        ))}
      </span>
    </>
  );
}

/** La primera venta simulada llega a los 10 s de abrir un Evento; las siguientes, cada 8–15 s. */
const PRIMERA_VENTA_MS = 10_000;
const siguienteVenta = () => 8_000 + Math.random() * 7_000;

/**
 * Ventas de ejemplo que llegan solas al Evento abierto (decisión 113). Viven solo en esta pantalla:
 * no se guardan, así que la portada y las otras pestañas no las ven y se borran al recargar.
 */
function useVentasSimuladas(noche: Noche, web: Venta[]) {
  const [simuladas, setSimuladas] = useState<Venta[]>([]);
  useEffect(() => {
    let espera: ReturnType<typeof setTimeout>;
    const programar = (ms: number) => {
      espera = setTimeout(() => {
        setSimuladas((s) => {
          const venta = ventaSimulada(noche, [...web, ...s]);
          return venta ? [...s, venta] : s;
        });
        programar(siguienteVenta());
      }, ms);
    };
    programar(PRIMERA_VENTA_MS);
    return () => clearTimeout(espera);
  }, [noche, web]);
  return { simuladas, borrar: () => setSimuladas([]) };
}

// La Vista del dueño muestra un Evento a la vez, elegido con sus chips; por defecto, el inicial.
export function DuenoDiscoteca() {
  const { items: live, clear } = useLive<Venta>(KEY);
  const { items: pasesUsados, clear: borrarUsados } = useLive<PaseUsado>(KEY_USADOS);
  const [noche, setNoche] = useState(() => noches.find((n) => n.id === NOCHE_INICIAL)!);
  const { simuladas, borrar } = useVentasSimuladas(noche, live);
  const reiniciar = () => {
    clear();
    borrarUsados();
    borrar();
  };
  const { ventas, ventasWeb, ingresos, resto, entradas, boxes, personas } = resumenDelEvento(
    noche,
    [...live, ...simuladas],
    Object.fromEntries(pasesUsados.map((u) => [u.id, u.hora])),
  );

  const porTipo = entradas.map((e) => ({ label: `Entradas ${tiposDeEntrada[e.tipo].nombre}`, v: e.vendidas, max: e.cupo }));
  const entradasVendidas = porTipo.reduce((a, x) => a + x.v, 0);
  const cupoEntradas = porTipo.reduce((a, x) => a + x.max, 0);
  const boxTotal = boxes.reduce((a, b) => a + b.total, 0);
  const boxVend = boxes.reduce((a, b) => a + b.vendidos, 0);

  const barras = [...porTipo, ...boxes.map((b) => ({ label: `Box ${niveles[b.nivel].nombre}`, v: b.vendidos, max: b.total }))];

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.fg }}>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] tracking-[0.2em] uppercase" style={{ color: C.lime }}>
              Vista del dueño · {nombreDelEvento(noche)}
            </p>
            <h1 className="mt-1 font-display text-[clamp(2rem,5vw,3.2rem)] leading-none uppercase">Ventas en vivo</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/demos/discoteca/puerta"
              className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]"
              style={{ borderColor: C.line }}
            >
              <DoorOpen className="size-4" aria-hidden /> Modo puerta
            </Link>
            <button
              onClick={reiniciar}
              className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]"
              style={{ borderColor: C.line }}
            >
              <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
            </button>
          </div>
        </div>

        <div className="mt-6">
          <ChipsDeEvento elegida={noche} onElegir={setNoche} />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {[
            ["Ingresos", soles(ingresos)],
            ["Resto por cobrar en el local", soles(resto)],
            ["Entradas vendidas", `${entradasVendidas}/${cupoEntradas}`],
            ["Boxes separados", `${boxVend}/${boxTotal}`],
            ["Ventas web hoy", String(ventasWeb)],
            ["Personas que entraron", `${personas.entraron}/${personas.conPase}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-3xl border p-5" style={{ borderColor: C.line, background: C.card }}>
              <dt className="text-[13px]" style={{ color: C.mute }}>
                {k}
              </dt>
              <dd className="cifra-caja mt-1 font-display text-[30px] tabular-nums">
                <Cifra texto={v} />
              </dd>
            </div>
          ))}
        </dl>

        {live.length === 0 && (
          <p className="mt-6 rounded-3xl p-5 text-[15px] font-semibold" style={{ background: C.lime, color: C.bg }}>
            Compra una entrada o un box en la vista del cliente (otra pestaña) y verás la venta y los cupos moverse aquí al instante.
          </p>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-[28px] border p-6" style={{ borderColor: C.line, background: C.card }} aria-label="Cupos">
            <h2 className="font-display text-[20px] uppercase">Cupos</h2>
            <ul className="mt-5 space-y-5">
              {barras.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between text-[14px]">
                    <span>{b.label}</span>
                    <span className="tabular-nums" style={{ color: C.mute }}>
                      {b.v}/{b.max}
                    </span>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full" style={{ background: C.line }}>
                    <div
                      className="h-full rounded-full transition-[width] duration-700 ease-out"
                      style={{ background: b.v >= b.max ? C.pink : C.lime, width: `${Math.min(100, (b.v / b.max) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[28px] border p-6" style={{ borderColor: C.line, background: C.card }} aria-label="Últimas ventas">
            <h2 className="font-display text-[20px] uppercase">Últimas ventas</h2>
            <ul className="mt-4 divide-y" style={{ borderColor: C.line }}>
              <AnimatePresence initial={false}>
                {ventas.map((v) => (
                  <motion.li
                    key={v.id}
                    layout
                    initial={{ opacity: 0, x: -20, backgroundColor: "#D7FF3A33" }}
                    animate={{ opacity: 1, x: 0, backgroundColor: "#00000000" }}
                    transition={{ duration: 1 }}
                    className="flex items-center justify-between gap-3 border-white/10 px-2 py-3"
                  >
                    <span>
                      <span className="block text-[15px] font-semibold">
                        {v.detalle}
                        {v.tipo === "entrada" ? ` × ${v.cantidad}` : ""}
                      </span>
                      <span className="text-[13px]" style={{ color: C.mute }}>
                        {v.hora} · {v.cliente} · {v.metodo}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      {v.live && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-bold uppercase"
                          style={{ background: C.lime, color: C.bg }}
                        >
                          Web
                        </span>
                      )}
                      {v.simulada && (
                        <span
                          className="rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase"
                          style={{ borderColor: C.line, color: C.mute }}
                        >
                          Ejemplo
                        </span>
                      )}
                      <span className="font-display text-[18px] tabular-nums">{soles(v.total)}</span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import { C, KEY, NOCHE_INICIAL, boxes, noches, seed, tiposDeEntrada, type TipoEntrada, type Venta } from "../data";

// La Vista del dueño muestra la noche principal: solo cuenta lo vendido para esa noche.
const principal = noches.find((n) => n.id === NOCHE_INICIAL)!;
const deLaNoche = (v: Venta) => (v.noche ?? NOCHE_INICIAL) === NOCHE_INICIAL;

export function DuenoDiscoteca() {
  const { items: live, clear } = useLive<Venta>(KEY);
  const ventas = [...live.slice().reverse(), ...seed];
  const ingresos = ventas.reduce((a, v) => a + v.total, 0);
  const entradasLive = (t: TipoEntrada) => live.filter((v) => v.tipo === "entrada" && v.detalle === tiposDeEntrada[t].nombre && deLaNoche(v)).reduce((a, v) => a + v.cantidad, 0);
  const entradas = principal.general.vendidas + entradasLive("general");
  const entradasVip = principal.vip.vendidas + entradasLive("vip");
  const boxTotal = boxes.reduce((a, b) => a + b.total, 0);
  const boxVend = boxes.reduce((a, b) => a + b.vendidos, 0) + live.filter((v) => v.tipo === "box" && deLaNoche(v)).length;

  const barras = [
    { label: `Entradas ${tiposDeEntrada.general.nombre}`, v: entradas, max: principal.general.cupo },
    { label: `Entradas ${tiposDeEntrada.vip.nombre}`, v: entradasVip, max: principal.vip.cupo },
    ...boxes.map((b) => ({ label: `Box ${b.name}`, v: b.vendidos + live.filter((x) => x.detalle === `Box ${b.name}` && deLaNoche(x)).length, max: b.total })),
  ];

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.fg }}>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] tracking-[0.2em] uppercase" style={{ color: C.lime }}>Vista del dueño · Noche Neón</p>
            <h1 className="mt-1 font-display text-[clamp(2rem,5vw,3.2rem)] leading-none uppercase">Ventas en vivo</h1>
          </div>
          <button onClick={clear} className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]" style={{ borderColor: C.line }}>
            <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[["Ingresos", `S/ ${ingresos.toLocaleString("es-PE")}`], ["Entradas vendidas", `${entradas + entradasVip}/${principal.general.cupo + principal.vip.cupo}`], ["Boxes reservados", `${boxVend}/${boxTotal}`], ["Ventas web hoy", String(live.length)]].map(([k, v]) => (
            <div key={k} className="rounded-3xl border p-5" style={{ borderColor: C.line, background: C.card }}>
              <dt className="text-[13px]" style={{ color: C.mute }}>{k}</dt>
              <motion.dd key={v} initial={{ color: C.lime }} animate={{ color: C.fg }} transition={{ duration: 1.2 }} className="mt-1 font-display text-[30px] tabular-nums">{v}</motion.dd>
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
                  <div className="flex justify-between text-[14px]"><span>{b.label}</span><span className="tabular-nums" style={{ color: C.mute }}>{b.v}/{b.max}</span></div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full" style={{ background: C.line }}>
                    <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ background: b.v >= b.max ? C.pink : C.lime, width: `${Math.min(100, (b.v / b.max) * 100)}%` }} />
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
                  <motion.li key={v.id} layout initial={{ opacity: 0, x: -20, backgroundColor: "#D7FF3A33" }} animate={{ opacity: 1, x: 0, backgroundColor: "#00000000" }} transition={{ duration: 1 }} className="flex items-center justify-between gap-3 border-white/10 px-2 py-3">
                    <span>
                      <span className="block text-[15px] font-semibold">{v.detalle}{v.tipo === "entrada" ? ` × ${v.cantidad}` : ""}</span>
                      <span className="text-[13px]" style={{ color: C.mute }}>{v.hora} · {v.cliente} · {v.metodo}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      {v.live && <span className="rounded-full px-2 py-0.5 text-[11px] font-bold uppercase" style={{ background: C.lime, color: C.bg }}>Web</span>}
                      <span className="font-display text-[18px] tabular-nums">S/ {v.total}</span>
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

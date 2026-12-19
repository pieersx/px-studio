"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import { C, KEY, estados, seed, type EstadoPedido, type Pedido } from "../data";

const pen = (n: number) => `S/ ${n.toFixed(2)}`;
const siguiente: Record<EstadoPedido, EstadoPedido | null> = { nuevo: "cocina", cocina: "camino", camino: "entregado", entregado: null };
const accion: Record<EstadoPedido, string> = { nuevo: "A cocina", cocina: "Despachar", camino: "Entregado", entregado: "" };

export function DuenoBrosteria() {
  const { items: live, update, clear } = useLive<Pedido>(KEY);
  const pedidos = [...live.slice().reverse(), ...seed];
  const ventas = pedidos.reduce((a, p) => a + p.total, 0);
  const kpis = [
    ["Pedidos hoy", String(pedidos.length)],
    ["Ventas", pen(ventas)],
    ["Ticket promedio", pen(ventas / pedidos.length)],
    ["Por la web", `${live.length}`],
  ];

  return (
    <div className="min-h-screen font-display" style={{ background: "#F4EEE3", color: C.ink }}>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-extrabold tracking-[0.18em] uppercase" style={{ color: C.brown }}>
              Vista del dueño · hoy
            </p>
            <h1 className="mt-1 text-[clamp(2rem,5vw,3.2rem)] leading-none font-extrabold tracking-tight">Pedidos en vivo</h1>
          </div>
          <button
            onClick={clear}
            className="flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-[14px] font-bold"
            style={{ borderColor: C.line }}
          >
            <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map(([k, v]) => (
            <div key={k} className="rounded-3xl bg-white p-5">
              <dt className="text-[13px] font-semibold" style={{ color: C.brown }}>
                {k}
              </dt>
              <motion.dd
                key={v}
                initial={{ opacity: 0.3, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1 text-[30px] font-extrabold tracking-tight tabular-nums"
              >
                {v}
              </motion.dd>
            </div>
          ))}
        </dl>

        {live.length === 0 && (
          <p className="mt-6 rounded-3xl p-5 text-[15px] font-semibold" style={{ background: C.mustard }}>
            Haz un pedido en la vista del cliente (otra pestaña) y aparecerá aquí al instante, sin recargar.
          </p>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {estados.map((col) => {
            const lista = pedidos.filter((p) => p.estado === col.id);
            return (
              <section key={col.id} aria-label={col.label} className="rounded-[28px] p-3" style={{ background: "#24120A0a" }}>
                <h2 className="flex items-center justify-between px-2 py-2 text-[15px] font-extrabold">
                  {col.label} <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px] tabular-nums">{lista.length}</span>
                </h2>
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {lista.map((p) => (
                      <motion.li
                        key={p.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        className="rounded-3xl bg-white p-4"
                        style={{ boxShadow: p.live && p.estado === "nuevo" ? `0 0 0 3px ${C.red}` : undefined }}
                      >
                        <div className="flex items-center justify-between text-[13px] font-semibold" style={{ color: C.brown }}>
                          <span>
                            #{p.id} · {p.hora}
                          </span>
                          {p.live && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[11px] font-extrabold text-white uppercase"
                              style={{ background: C.red }}
                            >
                              Web
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[17px] font-extrabold">{p.cliente}</p>
                        <p className="text-[13px] font-semibold" style={{ color: C.brown }}>
                          {p.zona} · {p.pago}
                        </p>
                        <ul className="mt-2 text-[14px] font-medium">
                          {p.items.map((it) => (
                            <li key={it.name}>
                              {it.q} × {it.name}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[17px] font-extrabold tabular-nums">{pen(p.total)}</span>
                          {siguiente[p.estado] && p.live && (
                            <button
                              onClick={() => update(p.id, { estado: siguiente[p.estado]! })}
                              className="flex min-h-10 items-center gap-1 rounded-full px-4 text-[13px] font-bold text-white"
                              style={{ background: C.ink }}
                            >
                              {accion[p.estado]} <ArrowRight className="size-3.5" aria-hidden />
                            </button>
                          )}
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

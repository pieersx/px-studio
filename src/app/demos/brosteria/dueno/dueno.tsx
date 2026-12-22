"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import { C, KEY, estados, menu, pen, seed, titulo, type EstadoPedido, type Pedido } from "../data";

const siguiente: Record<EstadoPedido, EstadoPedido | null> = { nuevo: "cocina", cocina: "camino", camino: "entregado", entregado: null };
const accion: Record<EstadoPedido, string> = { nuevo: "A cocina", cocina: "Despachar", camino: "Entregado", entregado: "" };
const vacio: Record<EstadoPedido, string> = {
  nuevo: "Aquí caen los pedidos de la web.",
  cocina: "Nada en el aceite.",
  camino: "Ningún pedido en la calle.",
  entregado: "Todavía no se entrega ninguno.",
};

export function DuenoBrosteria() {
  const { items: live, update, clear } = useLive<Pedido>(KEY);
  const pedidos = [...live.slice().reverse(), ...seed];
  const ventas = pedidos.reduce((a, p) => a + p.total, 0);

  return (
    <div className="min-h-screen" style={{ background: C.tostado, color: C.masa }}>
      <div className="mx-auto max-w-[1360px] px-5 pt-8 pb-14 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className={`${titulo} text-[clamp(2.7rem,5.6vw,5rem)] leading-[0.9]`}>Pedidos de hoy</h1>
          <button
            onClick={clear}
            className="flex min-h-11 items-center gap-2 rounded-full border-2 px-5 text-[15px] font-medium"
            style={{ borderColor: `${C.arena}59` }}
          >
            <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
          </button>
        </div>

        {/* Las cifras cambian al instante, sin animación (decisión 132). */}
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
          {[
            ["Ventas", pen(ventas)],
            ["Pedidos", String(pedidos.length)],
            ["Ticket promedio", pen(ventas / pedidos.length)],
            ["Llegaron por la web", String(live.length)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[16px]" style={{ color: C.arena }}>
                {k}
              </dt>
              <dd className={`${titulo} mt-1 text-[clamp(1.9rem,3.4vw,2.9rem)] leading-none tabular-nums`}>{v}</dd>
            </div>
          ))}
        </dl>

        {live.length === 0 && (
          <p className="mt-8 rounded-2xl p-5 text-[17px] font-medium" style={{ background: C.aji, color: C.tostado }}>
            Haz un pedido en la vista del cliente (otra pestaña) y aparecerá aquí al instante, sin recargar.
          </p>
        )}

        <div className="mt-10 grid gap-x-5 gap-y-10 md:grid-cols-2 xl:grid-cols-4">
          {estados.map((col) => {
            const lista = pedidos.filter((p) => p.estado === col.id);
            return (
              <section key={col.id} aria-label={col.label}>
                <h2 className={`${titulo} flex items-baseline justify-between text-[26px] leading-none`}>
                  {col.label} <span className="tabular-nums">{lista.length}</span>
                </h2>
                {lista.length === 0 && (
                  <p className="mt-4 text-[16px]" style={{ color: C.arena }}>
                    {vacio[col.id]}
                  </p>
                )}
                <ul className="mt-4 space-y-3">
                  <AnimatePresence initial={false}>
                    {lista.map((p) => {
                      const nuevo = p.live && p.estado === "nuevo";
                      return (
                        <motion.li
                          key={p.id}
                          layout
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="rounded-2xl p-4"
                          style={{ background: nuevo ? C.aji : C.caoba, color: nuevo ? C.tostado : C.masa }}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="min-w-0 text-[19px] font-semibold break-words">{p.cliente}</p>
                            <p className="text-[16px] tabular-nums">{p.hora}</p>
                          </div>
                          <p className="text-[15px]" style={{ color: nuevo ? C.tostado : C.arena }}>
                            {p.zona},{" "}
                            {p.pago === "Efectivo" ? "paga en efectivo" : `pagado con ${p.pago === "Tarjeta" ? "tarjeta" : p.pago}`}
                          </p>
                          <ul className="mt-3 space-y-2">
                            {p.items.map((it) => {
                              const plato = menu.find((m) => m.name === it.name);
                              return (
                                <li key={it.name} className="flex items-center gap-3 text-[16px] font-medium">
                                  {plato && (
                                    <span className="relative block size-13 shrink-0 overflow-hidden rounded-xl">
                                      <Image src={plato.img} alt="" fill sizes="52px" className="object-cover" />
                                    </span>
                                  )}
                                  <span>
                                    {it.q} × {it.name}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                          <div className="mt-4 flex min-h-11 items-center justify-between gap-3">
                            <span className={`${titulo} text-[22px] leading-none tabular-nums`}>{pen(p.total)}</span>
                            {siguiente[p.estado] && p.live && (
                              <button
                                onClick={() => update(p.id, { estado: siguiente[p.estado]! })}
                                className="min-h-11 rounded-full px-5 text-[16px] font-semibold"
                                style={nuevo ? { background: C.tostado, color: C.masa } : { background: C.aji, color: C.tostado }}
                              >
                                {accion[p.estado]}
                              </button>
                            )}
                          </div>
                        </motion.li>
                      );
                    })}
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

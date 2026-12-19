"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import { C, KEY, barberos, horas, seed, type Cita } from "../data";

export function DuenoBarberia() {
  const { items: live, clear } = useLive<Cita>(KEY);
  const hoy = [...seed, ...live.filter((c) => c.dia === "Hoy")];
  const ingresos = hoy.reduce((a, c) => a + c.precio, 0);
  const ocupacion = Math.round((hoy.length / (horas.length * barberos.length)) * 100);
  const proximas = live.filter((c) => c.dia !== "Hoy");

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.fg }}>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] tracking-[0.2em] uppercase" style={{ color: C.brass }}>
              Vista del dueño · agenda de hoy
            </p>
            <h1 className="mt-1 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-none">Navaja &amp; Co.</h1>
          </div>
          <button
            onClick={clear}
            className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]"
            style={{ borderColor: C.line }}
          >
            <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Citas hoy", String(hoy.length)],
            ["Ingresos estimados", `S/ ${ingresos}`],
            ["Ocupación", `${ocupacion}%`],
            ["Reservas web", String(live.length)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-3xl border p-5" style={{ borderColor: C.line, background: C.card }}>
              <dt className="text-[13px]" style={{ color: C.mute }}>
                {k}
              </dt>
              <motion.dd key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="mt-1 font-display text-[34px] tabular-nums">
                {v}
              </motion.dd>
            </div>
          ))}
        </dl>

        {live.length === 0 && (
          <p className="mt-6 rounded-3xl p-5 text-[15px]" style={{ background: C.brass, color: C.bg }}>
            Reserva una cita en la vista del cliente (otra pestaña) y aparecerá aquí al instante. Elige &quot;Hoy&quot; para verla en la
            agenda.
          </p>
        )}

        <div
          className="mt-8 overflow-x-auto rounded-[28px] border"
          style={{ borderColor: C.line, background: C.card }}
          tabIndex={0}
          role="region"
          aria-label="Agenda de hoy, desliza para ver todos los barberos"
        >
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="sr-only">Agenda de hoy por barbero</caption>
            <thead>
              <tr>
                <th scope="col" className="w-20 p-4 text-[13px] font-normal" style={{ color: C.mute }}>
                  Hora
                </th>
                {barberos.map((b) => (
                  <th key={b.id} scope="col" className="p-4 font-display text-[20px] font-normal">
                    {b.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {horas.map((h) => (
                <tr key={h} className="border-t" style={{ borderColor: C.line }}>
                  <th scope="row" className="p-3 text-[14px] font-normal tabular-nums" style={{ color: C.mute }}>
                    {h}
                  </th>
                  {barberos.map((b) => {
                    const cita = hoy.find((c) => c.barbero === b.id && c.hora === h);
                    return (
                      <td key={b.id} className="p-1.5">
                        <AnimatePresence>
                          {cita && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: "spring", stiffness: 300, damping: 24 }}
                              className="rounded-2xl px-3 py-2"
                              style={{ background: cita.live ? C.brass : "#2A2620", color: cita.live ? C.bg : C.fg }}
                            >
                              <p className="text-[14px] font-semibold">{cita.cliente}</p>
                              <p className="text-[12px] opacity-80">
                                {cita.corte} · S/ {cita.precio}
                                {cita.adelanto ? " · adelanto ✓" : ""}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {proximas.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-[26px]">Próximos días</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {proximas.map((c) => (
                <motion.li
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border p-4 capitalize"
                  style={{ borderColor: C.brass }}
                >
                  <p className="font-semibold">
                    {c.cliente} · {c.dia} {c.hora}
                  </p>
                  <p className="text-[14px]" style={{ color: C.mute }}>
                    {c.corte} con {barberos.find((b) => b.id === c.barbero)?.name}
                  </p>
                </motion.li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

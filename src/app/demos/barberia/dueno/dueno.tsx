"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import { C, KEY, barberos, cortes, fotoCorte, horas, seed, type Cita } from "../data";

const titulo = "font-display font-extrabold tracking-[-0.015em]";

export function DuenoBarberia() {
  const { items: live, clear } = useLive<Cita>(KEY);
  const hoy = [...seed, ...live.filter((c) => c.dia === "Hoy")];
  const ingresos = hoy.reduce((a, c) => a + c.precio, 0);
  const ocupacion = Math.round((hoy.length / (horas.length * barberos.length)) * 100);
  const proximas = live.filter((c) => c.dia !== "Hoy");

  return (
    <div className="min-h-screen" style={{ background: C.porcelana, color: C.tinta }}>
      <div style={{ background: C.botella, color: C.porcelana }}>
        <div className="mx-auto max-w-[1360px] px-5 pt-8 pb-10 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className={`${titulo} text-[clamp(3rem,6vw,5rem)] leading-[0.86]`}>Agenda de hoy</h1>
            <button
              onClick={clear}
              className="flex min-h-11 items-center gap-2 rounded-md border-2 px-4 text-[15px] font-medium"
              style={{ borderColor: C.botella2 }}
            >
              <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
            </button>
          </div>

          {/* Las cifras cambian al instante, sin animación (decisión 132). */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
            {[
              ["Citas de hoy", String(hoy.length)],
              ["Ingresos estimados", `S/ ${ingresos}`],
              ["Sillas ocupadas", `${ocupacion}%`],
              ["Reservas por la web", String(live.length)],
            ].map(([k, v]) => (
              <div key={k} className="border-t-2 pt-3" style={{ borderColor: C.botella2 }}>
                <dt className="text-[15px]" style={{ color: C.niebla }}>
                  {k}
                </dt>
                <dd className={`${titulo} mt-1 text-[48px] leading-none tabular-nums`}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 py-8 md:px-10">
        {live.length === 0 && (
          <p className="mb-6 rounded-md p-5 text-[16px]" style={{ background: C.mostaza }}>
            Reserva una cita en la vista del cliente (otra pestaña) y aparecerá aquí al instante. Elige &quot;Hoy&quot; para verla en la
            agenda.
          </p>
        )}

        <div
          className="overflow-x-auto rounded-lg border"
          style={{ borderColor: C.linea, background: C.blanco }}
          tabIndex={0}
          role="region"
          aria-label="Agenda de hoy, desliza para ver todos los barberos"
        >
          <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
            <caption className="sr-only">Agenda de hoy por barbero</caption>
            <thead>
              <tr>
                <th scope="col" className="w-20 p-4 text-[14px] font-normal" style={{ color: C.humo }}>
                  Hora
                </th>
                {barberos.map((b) => (
                  <th key={b.id} scope="col" className="p-3 font-normal">
                    <span className="flex items-center gap-3">
                      <span className="relative block size-12 overflow-hidden rounded-full">
                        <Image src={b.cara} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span className={`${titulo} text-[28px] leading-none`}>{b.name}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {horas.map((h) => (
                <tr key={h} className="border-t" style={{ borderColor: C.linea }}>
                  <th scope="row" className="p-4 text-[15px] font-normal tabular-nums" style={{ color: C.humo }}>
                    {h}
                  </th>
                  {barberos.map((b) => {
                    const cita = hoy.find((c) => c.barbero === b.id && c.hora === h);
                    const corte = cortes.find((c) => c.name === cita?.corte);
                    return (
                      <td key={b.id} className="h-[68px] p-1.5">
                        <AnimatePresence>
                          {cita && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.92 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                              className="flex items-center gap-3 rounded-md p-1.5"
                              style={{ background: cita.live ? C.mostaza : C.porcelana }}
                            >
                              {corte && (
                                <span className="relative block size-11 shrink-0 overflow-hidden rounded">
                                  <Image src={fotoCorte(corte.id)} alt="" fill sizes="44px" className="object-cover object-[50%_20%]" />
                                </span>
                              )}
                              <span className="min-w-0">
                                <span className="block text-[15px] leading-tight font-semibold">{cita.cliente}</span>
                                <span className="block text-[14px] leading-tight">
                                  {cita.corte}, S/ {cita.precio}
                                  {cita.adelanto ? ", con adelanto" : ""}
                                </span>
                              </span>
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
          <section className="mt-10">
            <h2 className={`${titulo} text-[40px] leading-none`}>Próximos días</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {proximas.map((c) => (
                <li key={c.id} className="rounded-md p-4" style={{ background: C.mostaza }}>
                  <p className="font-semibold">
                    {c.cliente}, {c.dia.toLowerCase()} a las {c.hora}
                  </p>
                  <p className="text-[15px]">
                    {c.corte} con {barberos.find((b) => b.id === c.barbero)?.name}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

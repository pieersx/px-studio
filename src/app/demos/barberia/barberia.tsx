"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Check, Clock, Scissors } from "lucide-react";

const C = { bg: "#1C1A17", card: "#26231F", line: "#3A362F", fg: "#EDE6DA", mute: "#A39A8B", brass: "#C8A25A" };

const servicios = [
  { id: "corte", name: "Corte clásico", min: 40, price: 35 },
  { id: "fade", name: "Fade + diseño", min: 50, price: 45 },
  { id: "barba", name: "Perfilado de barba", min: 30, price: 25 },
  { id: "combo", name: "Corte + barba", min: 70, price: 55 },
];

const barberos = [
  { id: "kevin", name: "Kevin", spec: "Fades y diseños", years: 7 },
  { id: "jose", name: "José", spec: "Clásicos y tijera", years: 12 },
  { id: "andre", name: "André", spec: "Barba y toalla caliente", years: 5 },
];

const horas = ["10:00", "10:45", "11:30", "12:15", "14:00", "14:45", "15:30", "16:15", "17:00", "17:45", "18:30", "19:15"];
// Ocupados de ejemplo: en el sistema real vienen de la base de datos.
const ocupado = (barbero: string, dia: number, h: string) => (barbero.length * 7 + dia * 3 + h.charCodeAt(1) + h.charCodeAt(3)) % 4 === 0;

const subscribe = () => () => {};
const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

const pasos = ["Servicio", "Barbero", "Fecha", "Confirmar"];

export function Barberia() {
  const mounted = useMounted();
  const [paso, setPaso] = useState(0);
  const [servicio, setServicio] = useState<string | null>(null);
  const [barbero, setBarbero] = useState<string | null>(null);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState<string | null>(null);
  const [hecho, setHecho] = useState(false);

  const dias = useMemo(() => {
    if (!mounted) return [];
    const fmt = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric" });
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return { i, label: i === 0 ? "Hoy" : fmt.format(d).replace(".", ""), domingo: d.getDay() === 0 };
    });
  }, [mounted]);

  const s = servicios.find((x) => x.id === servicio);
  const b = barberos.find((x) => x.id === barbero);

  const next = () => setPaso((p) => Math.min(3, p + 1));

  return (
    <div style={{ background: C.bg, color: C.fg }} className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3">
          <Scissors className="size-5" style={{ color: C.brass }} />
          <span className="font-display text-[24px]">Navaja &amp; Co.</span>
        </div>
        <span className="text-[13px]" style={{ color: C.mute }}>Av. Brasil 2450 · Mar–Dom</span>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-8 pb-20 lg:grid-cols-[1fr_1.1fr]">
        {/* Texto */}
        <section className="lg:sticky lg:top-20 lg:self-start">
          <p className="text-[12px] tracking-[0.25em] uppercase" style={{ color: C.brass }}>Reserva online</p>
          <h1 className="mt-5 font-display text-[clamp(3rem,7vw,5.6rem)] leading-[0.95]">
            Tu silla,
            <br />
            <em style={{ color: C.brass }}>sin esperar.</em>
          </h1>
          <p className="mt-6 max-w-sm text-[16px] leading-relaxed" style={{ color: C.mute }}>
            Elige servicio, barbero y hora. Te recordamos por WhatsApp dos horas antes.
          </p>
          <dl className="mt-10 grid max-w-sm grid-cols-3 gap-4 border-t pt-6" style={{ borderColor: C.line }}>
            {[["4.9", "en Google"], ["3", "barberos"], ["2 h", "recordatorio"]].map(([k, v]) => (
              <div key={v}>
                <dt className="font-display text-[30px]">{k}</dt>
                <dd className="text-[12px]" style={{ color: C.mute }}>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Reserva */}
        <section className="rounded-[28px] border p-6 md:p-8" style={{ background: C.card, borderColor: C.line }}>
          {hecho ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-14 text-center">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
                className="mx-auto grid size-16 place-items-center rounded-full"
                style={{ background: C.brass, color: C.bg }}
              >
                <Check className="size-8" />
              </motion.span>
              <h2 className="mt-6 font-display text-[36px]">¡Listo, te esperamos!</h2>
              <p className="mt-2 text-[15px]" style={{ color: C.mute }}>
                {s?.name} con {b?.name} · {dias[dia]?.label} a las {hora}
              </p>
              <button
                onClick={() => { setHecho(false); setPaso(0); setServicio(null); setBarbero(null); setHora(null); }}
                className="mt-8 rounded-full border px-5 py-2.5 text-[14px]"
                style={{ borderColor: C.line }}
              >
                Hacer otra reserva
              </button>
            </motion.div>
          ) : (
            <>
              {/* Progreso */}
              <div className="flex items-center gap-2">
                {paso > 0 && (
                  <button aria-label="Atrás" onClick={() => setPaso(paso - 1)} className="grid size-8 place-items-center rounded-full" style={{ background: C.line }}>
                    <ArrowLeft className="size-4" />
                  </button>
                )}
                <div className="flex flex-1 gap-1.5">
                  {pasos.map((p, i) => (
                    <div key={p} className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                      <motion.div className="h-full" style={{ background: C.brass }} animate={{ width: i <= paso ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
                    </div>
                  ))}
                </div>
                <span className="text-[12px] tabular-nums" style={{ color: C.mute }}>{paso + 1}/4</span>
              </div>
              <h2 className="mt-6 font-display text-[32px]">{pasos[paso]}</h2>

              <AnimatePresence mode="wait">
                <motion.div
                  key={paso}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-5"
                >
                  {paso === 0 && (
                    <div className="space-y-2.5">
                      {servicios.map((x) => (
                        <Option key={x.id} active={servicio === x.id} onClick={() => { setServicio(x.id); next(); }}>
                          <span className="min-w-0 text-[17px] leading-tight">{x.name}</span>
                          <span className="flex shrink-0 items-center gap-3 text-[14px] whitespace-nowrap" style={{ color: C.mute }}>
                            <span className="flex items-center gap-1"><Clock className="size-3.5" />{x.min} min</span>
                            <span style={{ color: C.fg }}>S/ {x.price}</span>
                          </span>
                        </Option>
                      ))}
                    </div>
                  )}

                  {paso === 1 && (
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {barberos.map((x) => (
                        <motion.button
                          key={x.id}
                          whileHover={{ y: -3 }}
                          onClick={() => { setBarbero(x.id); setHora(null); next(); }}
                          className="rounded-2xl border p-4 text-left"
                          style={{ borderColor: barbero === x.id ? C.brass : C.line }}
                        >
                          <span className="grid size-14 place-items-center rounded-full font-display text-[24px]" style={{ background: C.line, color: C.brass }}>
                            {x.name[0]}
                          </span>
                          <span className="mt-4 block text-[18px]">{x.name}</span>
                          <span className="block text-[13px]" style={{ color: C.mute }}>{x.spec}</span>
                          <span className="mt-2 block text-[12px]" style={{ color: C.brass }}>{x.years} años de oficio</span>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {paso === 2 && (
                    <div>
                      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                        {dias.map((d) => (
                          <button
                            key={d.i}
                            disabled={d.domingo}
                            onClick={() => { setDia(d.i); setHora(null); }}
                            className="shrink-0 rounded-2xl px-4 py-3 text-[14px] capitalize disabled:opacity-30"
                            style={{ background: dia === d.i ? C.brass : C.line, color: dia === d.i ? C.bg : C.fg }}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {horas.map((h) => {
                          const busy = barbero ? ocupado(barbero, dia, h) : false;
                          return (
                            <button
                              key={h}
                              disabled={busy}
                              onClick={() => setHora(h)}
                              className="rounded-xl border py-2.5 text-[14px] tabular-nums transition-colors disabled:line-through disabled:opacity-30"
                              style={{ borderColor: hora === h ? C.brass : C.line, background: hora === h ? "#C8A25A22" : "transparent" }}
                            >
                              {h}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        disabled={!hora}
                        onClick={next}
                        className="mt-6 w-full rounded-full py-3.5 text-[15px] font-medium disabled:opacity-40"
                        style={{ background: C.brass, color: C.bg }}
                      >
                        Continuar
                      </button>
                    </div>
                  )}

                  {paso === 3 && (
                    <div>
                      <dl className="divide-y rounded-2xl border" style={{ borderColor: C.line }}>
                        {[
                          ["Servicio", `${s?.name} · ${s?.min} min`],
                          ["Barbero", b?.name],
                          ["Fecha", `${dias[dia]?.label} · ${hora}`],
                          ["Total", `S/ ${s?.price} (pagas en el local)`],
                        ].map(([k, v]) => (
                          <div key={k} className="flex justify-between px-4 py-3.5 text-[15px]" style={{ borderColor: C.line }}>
                            <dt style={{ color: C.mute }}>{k}</dt>
                            <dd className="capitalize">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <input placeholder="Tu nombre" className="mt-4 w-full rounded-xl border bg-transparent px-4 py-3 text-[15px] outline-none focus:border-[#C8A25A]" style={{ borderColor: C.line }} />
                      <input placeholder="Celular para el recordatorio" inputMode="tel" className="mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-[15px] outline-none focus:border-[#C8A25A]" style={{ borderColor: C.line }} />
                      <button onClick={() => setHecho(true)} className="mt-5 w-full rounded-full py-3.5 text-[15px] font-medium" style={{ background: C.brass, color: C.bg }}>
                        Confirmar reserva
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Option({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left"
      style={{ borderColor: active ? C.brass : C.line }}
    >
      {children}
    </motion.button>
  );
}

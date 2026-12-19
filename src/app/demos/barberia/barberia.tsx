"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, Clock, Scissors, Star } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive, useMounted } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { Cerca } from "@/components/cerca";
import { CorteDiagrama } from "./corte-diagrama";
import { C, KEY, barberos, cortes, horas, ocupado, seed, type Cita, type Fade } from "./data";

const ease = [0.16, 1, 0.3, 1] as const;
const tema: Tema = { bg: C.card, fg: C.fg, accent: C.brass, accentFg: C.bg, muted: C.mute, line: C.line };
const pasos = ["Corte", "Barbero", "Fecha", "Confirmar"];

export function Barberia() {
  const mounted = useMounted();
  const citas = useLive<Cita>(KEY);
  const [paso, setPaso] = useState(0);
  const [corte, setCorte] = useState<Fade | null>(null);
  const [barbero, setBarbero] = useState<string | null>(null);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [pagando, setPagando] = useState(false);
  const [hecho, setHecho] = useState<Cita | null>(null);

  const dias = useMemo(() => {
    if (!mounted) return [];
    const fmt = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric" });
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return { i, label: i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmt.format(d).replace(".", ""), domingo: d.getDay() === 0 };
    });
  }, [mounted]);

  const c = cortes.find((x) => x.id === corte);
  const b = barberos.find((x) => x.id === barbero);
  const reservadas = [...(dia === 0 ? seed : []), ...citas.items]
    .filter((x) => x.barbero === barbero && x.dia === (dia === 0 ? "Hoy" : dias[dia]?.label))
    .map((x) => x.hora);

  function elegirCorte(id: Fade) {
    setCorte(id);
    setPaso(1);
    document.getElementById("reserva")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function confirmar(adelanto: boolean) {
    const cita: Cita = {
      id: shortId(),
      corte: c!.name,
      barbero: barbero!,
      dia: dias[dia].label,
      hora: hora!,
      cliente: nombre.trim() || "Cliente web",
      precio: c!.price,
      adelanto,
      live: true,
    };
    citas.add(cita);
    setPagando(false);
    setHecho(cita);
  }

  function reiniciar() {
    setHecho(null);
    setPaso(0);
    setCorte(null);
    setBarbero(null);
    setHora(null);
  }

  return (
    <div style={{ background: C.bg, color: C.fg }} className="min-h-screen">
      {/* HERO ilustrado */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div>
            <div className="flex items-center gap-2.5">
              <Scissors className="size-5" style={{ color: C.brass }} aria-hidden />
              <span className="font-display text-[22px]">Navaja &amp; Co.</span>
            </div>
            <h1 className="mt-10 font-display text-[clamp(3.2rem,8vw,6.4rem)] leading-[0.92]">
              {["Tu silla,", "sin esperar."].map((t, i) => (
                <span key={t} className="block overflow-hidden pb-2">
                  <motion.em
                    className={`block ${i ? "" : "not-italic"}`}
                    style={{ color: i ? C.brass : undefined }}
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease }}
                  >
                    {t}
                  </motion.em>
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-sm text-[17px] leading-relaxed" style={{ color: C.mute }}>
              Reserva en 30 segundos. Te recordamos por WhatsApp dos horas antes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#menu"
                className="flex min-h-13 items-center rounded-full px-7 text-[16px] font-semibold"
                style={{ background: C.brass, color: C.bg }}
              >
                Ver cortes y reservar
              </a>
              <span className="flex min-h-13 items-center gap-2 rounded-full border px-5 text-[15px]" style={{ borderColor: C.line }}>
                <Star className="size-4 fill-current" style={{ color: C.brass }} aria-hidden /> 4.9 · 860 reseñas
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.2 }}
            className="relative mx-auto w-full max-w-[420px]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full border-[6px]" style={{ borderColor: C.brass }}>
              <Image
                src="/demos/barberia/barbero.webp"
                alt="Kevin, barbero de Navaja & Co., junto a un sillón clásico"
                fill
                fetchPriority="high"
                loading="eager"
                sizes="(min-width: 768px) 420px, 90vw"
                className="object-cover"
              />
            </div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="absolute -bottom-5 -left-4 rounded-2xl p-4 shadow-2xl sm:-left-10"
              style={{ background: C.fg, color: C.bg }}
            >
              <p className="font-display text-[22px] leading-none">Kevin</p>
              <p className="mt-1 text-[13px] font-medium">7 años de oficio · rey del taper</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* MENÚ de cortes */}
      <section id="menu" className="mx-auto max-w-6xl scroll-mt-14 px-5 py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-none">El menú</h2>
          <p className="text-[15px]" style={{ color: C.mute }}>
            Toca un corte para reservarlo
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cortes.map((x, i) => (
            <motion.li
              key={x.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 3) * 0.06, duration: 0.6, ease }}
            >
              <button
                onClick={() => elegirCorte(x.id)}
                className="group flex w-full items-center gap-4 rounded-3xl border p-3 text-left transition-colors hover:border-[#D2A852]"
                style={{ borderColor: corte === x.id ? C.brass : C.line, background: C.card }}
              >
                <span
                  className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl transition-transform duration-500 group-hover:scale-[1.03]"
                  style={{ background: x.top ? C.brass : "#2A2620" }}
                >
                  <CorteDiagrama fade={x.id} className="size-24" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-display text-[22px] leading-tight">{x.name}</span>
                    {x.top && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase"
                        style={{ background: C.brass, color: C.bg }}
                      >
                        Más pedido
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[14px] leading-snug" style={{ color: C.mute }}>
                    {x.desc}
                  </span>
                  <span className="mt-2 flex items-center gap-3 text-[14px]">
                    <span className="font-semibold">S/ {x.price}</span>
                    <span className="flex items-center gap-1" style={{ color: C.mute }}>
                      <Clock className="size-3.5" aria-hidden />
                      {x.min} min
                    </span>
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </section>

      {/* Galería ilustrada */}
      <section className="mx-auto grid max-w-6xl gap-3 px-5 pb-16 md:grid-cols-[1fr_1.4fr]">
        {[
          ["/demos/barberia/taper-fade.webp", "Taper fade recién hecho, visto de perfil", "Taper fade", "aspect-square"],
          [
            "/demos/barberia/low-fade.webp",
            "Barbero haciendo un low fade con máquina",
            "Low fade en proceso",
            "aspect-[4/3] md:aspect-auto",
          ],
        ].map(([src, alt, cap, ratio]) => (
          <motion.figure
            key={src}
            initial={{ opacity: 0, clipPath: "inset(8% 8% 8% 8% round 28px)" }}
            whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease }}
            className={`relative overflow-hidden rounded-[28px] ${ratio}`}
          >
            <Cerca className="absolute inset-0">
              <Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </Cerca>
            <figcaption
              className="absolute bottom-4 left-4 rounded-full px-3 py-1.5 text-[13px] font-semibold"
              style={{ background: C.bg, color: C.fg }}
            >
              {cap}
            </figcaption>
          </motion.figure>
        ))}
      </section>

      {/* RESERVA */}
      <section id="reserva" className="mx-auto max-w-2xl scroll-mt-14 px-5 pb-24">
        <div className="rounded-[30px] border p-6 md:p-8" style={{ background: C.card, borderColor: C.line }}>
          {hecho ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-10 text-center"
              role="status"
            >
              <motion.span
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 14 }}
                className="mx-auto grid size-16 place-items-center rounded-full"
                style={{ background: C.brass, color: C.bg }}
              >
                <Check className="size-8" aria-hidden />
              </motion.span>
              <h2 className="mt-6 font-display text-[36px] leading-tight">¡Te esperamos, {hecho.cliente.split(" ")[0]}!</h2>
              <p className="mt-2 text-[16px]" style={{ color: C.mute }}>
                {hecho.corte} con {b?.name} · {hecho.dia} a las {hecho.hora}
              </p>
              <p className="mt-1 text-[14px]" style={{ color: C.mute }}>
                {hecho.adelanto ? "Adelanto de S/ 10 pagado." : "Pagas en el local."} Te escribiremos por WhatsApp.
              </p>
              <p className="mx-auto mt-6 max-w-sm rounded-2xl p-4 text-[14px]" style={{ background: "#ffffff0d" }}>
                Mira cómo le aparece al dueño en la{" "}
                <Link href="/demos/barberia/dueno" target="_blank" className="underline underline-offset-2" style={{ color: C.brass }}>
                  Vista del dueño
                </Link>
                .
              </p>
              <button onClick={reiniciar} className="mt-6 min-h-12 rounded-full border px-6 text-[15px]" style={{ borderColor: C.line }}>
                Hacer otra reserva
              </button>
            </motion.div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                {paso > 0 && (
                  <button
                    aria-label="Paso anterior"
                    onClick={() => setPaso(paso - 1)}
                    className="grid size-11 place-items-center rounded-full"
                    style={{ background: C.line }}
                  >
                    <ArrowLeft className="size-4" aria-hidden />
                  </button>
                )}
                <div className="flex flex-1 gap-1.5" aria-hidden>
                  {pasos.map((p, i) => (
                    <div key={p} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                      <div
                        className="h-full transition-[width] duration-500"
                        style={{ background: C.brass, width: i <= paso ? "100%" : "0%" }}
                      />
                    </div>
                  ))}
                </div>
                <span className="text-[13px] tabular-nums" style={{ color: C.mute }}>
                  Paso {paso + 1} de 4
                </span>
              </div>
              <h2 className="mt-6 font-display text-[34px]">{["Elige tu corte", "Elige barbero", "Elige día y hora", "Confirma"][paso]}</h2>

              <AnimatePresence mode="wait">
                <motion.div
                  key={paso}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease }}
                  className="mt-5"
                >
                  {paso === 0 && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {cortes.map((x) => (
                        <button
                          key={x.id}
                          onClick={() => {
                            setCorte(x.id);
                            setPaso(1);
                          }}
                          className="flex flex-col items-center rounded-2xl border p-3 text-center"
                          style={{ borderColor: corte === x.id ? C.brass : C.line }}
                        >
                          <CorteDiagrama fade={x.id} className="size-16" />
                          <span className="mt-1 text-[15px] font-semibold">{x.name}</span>
                          <span className="text-[13px]" style={{ color: C.mute }}>
                            S/ {x.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {paso === 1 && (
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {barberos.map((x) => (
                        <motion.button
                          key={x.id}
                          whileHover={{ y: -3 }}
                          onClick={() => {
                            setBarbero(x.id);
                            setHora(null);
                            setPaso(2);
                          }}
                          className="rounded-2xl border p-4 text-left"
                          style={{ borderColor: barbero === x.id ? C.brass : C.line }}
                        >
                          <span
                            className="relative grid size-16 place-items-center overflow-hidden rounded-full font-display text-[26px]"
                            style={{ background: C.line, color: C.brass }}
                          >
                            {x.foto ? <Image src={x.foto} alt="" fill sizes="64px" className="object-cover object-[50%_18%]" /> : x.name[0]}
                          </span>
                          <span className="mt-3 block text-[18px] font-semibold">{x.name}</span>
                          <span className="block text-[14px]" style={{ color: C.mute }}>
                            {x.spec}
                          </span>
                          <span className="mt-1 block text-[13px]" style={{ color: C.brass }}>
                            {x.years} años de oficio
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {paso === 2 && (
                    <div>
                      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label="Día">
                        {dias.map((d) => (
                          <button
                            key={d.i}
                            role="radio"
                            aria-checked={dia === d.i}
                            disabled={d.domingo}
                            onClick={() => {
                              setDia(d.i);
                              setHora(null);
                            }}
                            className="min-h-12 shrink-0 rounded-2xl px-4 text-[15px] capitalize disabled:opacity-35"
                            style={{ background: dia === d.i ? C.brass : C.line, color: dia === d.i ? C.bg : C.fg }}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Hora">
                        {horas.map((h) => {
                          const busy = (barbero ? ocupado(barbero, dia, h) : false) || reservadas.includes(h);
                          return (
                            <button
                              key={h}
                              role="radio"
                              aria-checked={hora === h}
                              disabled={busy}
                              aria-label={`${h}${busy ? ", ocupado" : ""}`}
                              onClick={() => setHora(h)}
                              className="min-h-12 rounded-xl border text-[15px] tabular-nums transition-colors disabled:line-through disabled:opacity-35"
                              style={{ borderColor: hora === h ? C.brass : C.line, background: hora === h ? "#D2A85226" : "transparent" }}
                            >
                              {h}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        disabled={!hora}
                        onClick={() => setPaso(3)}
                        className="mt-6 min-h-13 w-full rounded-full text-[16px] font-semibold disabled:opacity-40"
                        style={{ background: C.brass, color: C.bg }}
                      >
                        Continuar
                      </button>
                    </div>
                  )}

                  {paso === 3 && c && b && (
                    <div>
                      <div className="flex items-center gap-4 rounded-2xl border p-4" style={{ borderColor: C.line }}>
                        <span className="grid size-16 shrink-0 place-items-center rounded-xl" style={{ background: "#2A2620" }}>
                          <CorteDiagrama fade={c.id} className="size-16" />
                        </span>
                        <dl className="flex-1 text-[15px]">
                          <dt className="sr-only">Corte</dt>
                          <dd className="font-semibold">
                            {c.name} · {c.min} min
                          </dd>
                          <dt className="sr-only">Barbero y fecha</dt>
                          <dd className="capitalize" style={{ color: C.mute }}>
                            Con {b.name} · {dias[dia]?.label} {hora}
                          </dd>
                          <dt className="sr-only">Precio</dt>
                          <dd className="mt-1 font-display text-[22px]">S/ {c.price}</dd>
                        </dl>
                      </div>
                      <label className="mt-4 block text-[14px]" style={{ color: C.mute }}>
                        Tu nombre
                        <input
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                          autoComplete="given-name"
                          className="mt-1 w-full rounded-xl border bg-transparent px-4 py-3 text-[16px] outline-none focus:border-[#D2A852]"
                          style={{ borderColor: C.line, color: C.fg }}
                        />
                      </label>
                      <button
                        onClick={() => setPagando(true)}
                        className="mt-5 min-h-13 w-full rounded-full text-[16px] font-semibold"
                        style={{ background: C.brass, color: C.bg }}
                      >
                        Reservar con S/ 10 de adelanto
                      </button>
                      <button
                        onClick={() => confirmar(false)}
                        className="mt-2 min-h-12 w-full rounded-full text-[15px]"
                        style={{ color: C.fg }}
                      >
                        Reservar y pagar todo en el local
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </section>

      <section className="relative h-[46vh] min-h-[300px]">
        <Cerca className="absolute inset-0">
          <Image
            src="/demos/barberia/sillon.webp"
            alt="Sillón de barbero clásico junto al espejo"
            fill
            sizes="100vw"
            className="object-cover opacity-70"
          />
        </Cerca>
        <div
          className="absolute inset-0 grid place-items-center"
          style={{ background: `linear-gradient(180deg, ${C.bg}, transparent 40%, ${C.bg})` }}
        >
          <p className="px-5 text-center font-display text-[clamp(2rem,5vw,3.6rem)] leading-tight">
            Av. Brasil 2450 · Mar–Dom
            <br />
            <em style={{ color: C.brass }}>10:00 a 20:00</em>
          </p>
        </div>
      </section>

      <DemoCredits dark />

      <PagoSimulado
        open={pagando}
        monto={10}
        concepto={`Adelanto · ${c?.name ?? ""} con ${b?.name ?? ""}`}
        tema={tema}
        onClose={() => setPagando(false)}
        onAprobado={() => confirmar(true)}
      />
    </div>
  );
}

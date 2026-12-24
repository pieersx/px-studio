"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, MapPin, MessageCircle } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive, useMounted } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { irA } from "@/components/demos/ir-a";
import { waLink } from "@/lib/site";
import { C, KEY, barberos, cortes, fotoCorte, horas, ocupado, seed, type Cita, type Fade } from "./data";

const ease = [0.16, 1, 0.3, 1] as const;
const tema: Tema = { bg: C.blanco, fg: C.tinta, accent: C.botella, accentFg: C.porcelana, muted: C.humo, line: C.linea };
const titulo = "font-display font-extrabold tracking-[-0.015em]";
const ancho = "mx-auto max-w-[1360px] px-5 md:px-10";
const direccion = "Av. Brasil 2450";
const corteYBarba = cortes.find((x) => x.id === "barba")!;

export function Barberia() {
  const mounted = useMounted();
  const citas = useLive<Cita>(KEY);
  const [paso, setPaso] = useState(0);
  const [corte, setCorte] = useState<Fade | null>(null);
  const [barbero, setBarbero] = useState<string | null>(null);
  const [diaElegido, setDia] = useState<number | null>(null);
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

  // Los domingos la barbería cierra: ese día se empieza en "Mañana", no en un "Hoy" que no se puede tocar.
  const dia = diaElegido ?? (dias[0]?.domingo ? 1 : 0);

  const c = cortes.find((x) => x.id === corte);
  const b = barberos.find((x) => x.id === barbero);
  const reservadas = [...(dia === 0 ? seed : []), ...citas.items]
    .filter((x) => x.barbero === barbero && x.dia === (dia === 0 ? "Hoy" : dias[dia]?.label))
    .map((x) => x.hora);

  // Tras una reserva, la hora elegida ya está tomada: la siguiente vuelve a elegirla.
  function empezarOtra() {
    if (hecho) setHora(null);
    setHecho(null);
  }

  // Se puede empezar por el corte o por el barbero: el paso que ya está resuelto se salta.
  function elegirCorte(id: Fade) {
    empezarOtra();
    setCorte(id);
    setPaso(barbero ? 2 : 1);
  }

  function elegirBarbero(id: string) {
    empezarOtra();
    if (id !== barbero) setHora(null);
    setBarbero(id);
    setPaso(corte ? 2 : 0);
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
    <div style={{ background: C.porcelana, color: C.tinta }} className="min-h-screen">
      {/* Portada: la foto ocupa todo el celular; en PC se funde con el verde y el título la pisa */}
      <section
        className="relative flex min-h-[calc(100svh-48px)] flex-col overflow-hidden md:min-h-[min(calc(100svh-48px),900px)]"
        style={{ background: C.botella, color: C.porcelana }}
      >
        <div className="absolute inset-x-0 top-0 h-[74%] md:left-[36%] md:h-full">
          <Image
            src="/demos/barberia/portada.webp"
            alt="Barbero de Navaja & Co. dando el último toque a un corte clásico, con talco en el aire"
            fill
            fetchPriority="high"
            loading="eager"
            sizes="(min-width: 768px) 64vw, 100vw"
            className="object-cover object-[60%_30%] md:object-[50%_38%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 md:hidden"
            style={{
              background: `linear-gradient(180deg, ${C.botella}99, transparent 22%, transparent 55%, ${C.botella}CC 84%, ${C.botella})`,
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden md:block"
            style={{ background: `linear-gradient(90deg, ${C.botella}, ${C.botella}99 22%, transparent 52%)` }}
          />
        </div>

        <header className={`${ancho} relative flex w-full items-center gap-8 pt-5 md:pt-8`}>
          <span className={`${titulo} text-[30px] leading-none md:text-[34px]`}>Navaja &amp; Co.</span>
          <nav aria-label="Secciones" className="hidden gap-2 text-[16px] font-medium md:flex">
            {[
              ["#cortes", "Cortes"],
              ["#barberos", "Barberos"],
              ["#local", "El local"],
            ].map(([href, t]) => (
              <a key={href} href={href} className="flex min-h-11 items-center px-3 underline-offset-4 hover:underline">
                {t}
              </a>
            ))}
          </nav>
        </header>

        <div className={`${ancho} relative mt-auto w-full pb-8 md:pb-14`}>
          <h1 className={`${titulo} text-[clamp(5.2rem,14.5vw,13.5rem)] leading-[0.8]`}>
            {["Tu silla,", "sin esperar"].map((t, i) => (
              <span key={t} className="-mb-[0.1em] block overflow-hidden pt-[0.06em] pb-[0.14em]">
                <motion.span
                  className="block"
                  initial={{ y: "115%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.05 + i * 0.09, ease }}
                >
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-[34ch] text-[17px] text-balance leading-relaxed md:mt-7 md:text-[19px]">
            Elige tu corte, tu barbero y la hora. Llegas y te sientas.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 md:mt-8">
            <button
              onClick={() => irA("reserva")}
              className="min-h-14 w-full rounded-lg px-8 text-[17px] font-semibold transition-colors hover:bg-[#ffc84d] sm:w-auto"
              style={{ background: C.mostaza, color: C.tinta }}
            >
              Reservar mi silla
            </button>
            <p className="text-[16px]" style={{ color: C.niebla }}>
              {direccion}, de lunes a sábado
            </p>
          </div>
        </div>
      </section>

      {/* Cortes: cada uno con su foto; el más pedido ocupa cuatro lugares */}
      <section id="cortes" className={`${ancho} scroll-mt-12 py-16 md:py-24`}>
        <div className="mb-8 md:mb-12">
          <h2 className={`${titulo} max-w-[11ch] text-[clamp(3.6rem,8vw,7rem)] leading-[0.86]`}>Pide el corte por su foto</h2>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed" style={{ color: C.humo }}>
            No tienes que saber cómo se llama. Toca el que te gusta y te guardamos la silla.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
          {cortes.map((x) => (
            <li key={x.id} className={`group relative flex flex-col ${x.top ? "col-span-2 lg:row-span-2" : ""}`}>
              <div className={`relative overflow-hidden rounded-md ${x.top ? "aspect-[4/5] lg:aspect-auto lg:flex-1" : "aspect-[4/5]"}`}>
                <Image
                  src={fotoCorte(x.id)}
                  alt={x.alt}
                  fill
                  sizes={x.top ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                {x.top && (
                  <p
                    className="absolute top-3 left-3 rounded px-2.5 py-1 text-[14px] font-semibold"
                    style={{ background: C.mostaza, color: C.tinta }}
                  >
                    El más pedido
                  </p>
                )}
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-3">
                <h3 className={`${titulo} leading-[0.95] ${x.top ? "text-[44px] md:text-[56px]" : "text-[27px] md:text-[32px]"}`}>
                  {x.name}
                </h3>
                <p className={`shrink-0 font-semibold tabular-nums ${x.top ? "text-[22px]" : "text-[17px]"}`}>S/ {x.price}</p>
              </div>
              <p className="mt-1.5 text-[15px] leading-snug" style={{ color: C.humo }}>
                {x.desc} {x.min}&nbsp;min.
              </p>
              <div className="mt-auto pt-3">
                {/* El botón cubre toda la ficha: tocar la foto también reserva. */}
                <button
                  onClick={() => {
                    elegirCorte(x.id);
                    irA("reserva");
                  }}
                  aria-label={`Reservar ${x.name}`}
                  className="min-h-11 w-full rounded-md border-2 px-4 text-[15px] font-semibold transition-colors group-hover:bg-[#0E2B25] group-hover:text-[#F0F3EE] after:absolute after:inset-0"
                  style={{ borderColor: C.botella }}
                >
                  Reservar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Afeitado: la foto es casi negra, así que el texto vive en su lado oscuro */}
      <section className="relative overflow-hidden bg-black text-white">
        <div className="relative aspect-[4/3] md:absolute md:inset-y-0 md:right-0 md:left-[22%] md:aspect-auto">
          <Image
            src="/demos/barberia/afeitado-navaja.webp"
            alt="Afeitado a navaja con espuma, el cliente recostado bajo la capa a rayas"
            fill
            sizes="(min-width: 768px) 78vw, 100vw"
            className="object-cover object-[60%_60%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden md:block"
            style={{ background: "linear-gradient(90deg, #000, transparent 38%)" }}
          />
        </div>
        <div className={`${ancho} relative flex flex-col justify-center pt-6 pb-14 md:min-h-[640px] md:py-20`}>
          <h2 className={`${titulo} max-w-[9ch] text-[clamp(3.6rem,8vw,7rem)] leading-[0.86]`}>La barba, a navaja</h2>
          <p className="mt-5 max-w-[32ch] text-[17px] leading-relaxed text-white/85">
            Toalla caliente, espuma y perfilado. Con el corte incluido, {corteYBarba.min} minutos y sales nuevo.
          </p>
          <button
            onClick={() => {
              elegirCorte(corteYBarba.id);
              irA("reserva");
            }}
            className="mt-7 min-h-14 rounded-lg px-7 text-[17px] font-semibold transition-colors hover:bg-[#ffc84d] md:self-start"
            style={{ background: C.mostaza, color: C.tinta }}
          >
            Reservar corte y barba, S/ {corteYBarba.price}
          </button>
        </div>
      </section>

      {/* Barberos */}
      <section id="barberos" className={`${ancho} scroll-mt-12 py-16 md:py-24`}>
        <h2 className={`${titulo} text-[clamp(3.6rem,8vw,7rem)] leading-[0.86]`}>¿Con quién te cortas?</h2>
        <ul className="mt-8 grid gap-10 md:mt-12 md:grid-cols-3 md:gap-5">
          {barberos.map((x) => (
            <li key={x.id}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-md">
                <Image src={x.foto} alt={x.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              </div>
              <h3 className={`${titulo} mt-4 text-[44px] leading-[0.9]`}>{x.name}</h3>
              <p className="mt-1.5 text-[16px]" style={{ color: C.humo }}>
                {x.spec}, {x.years} años de oficio
              </p>
              <button
                onClick={() => {
                  elegirBarbero(x.id);
                  irA("reserva");
                }}
                className="mt-4 min-h-12 w-full rounded-md border-2 px-5 text-[16px] font-semibold transition-colors hover:bg-[#0E2B25] hover:text-[#F0F3EE] md:w-auto"
                style={{ borderColor: C.botella }}
              >
                Reservar con {x.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Reserva */}
      <section id="reserva" className="scroll-mt-12" style={{ background: C.botella, color: C.porcelana }}>
        <div className={`${ancho} grid grid-cols-1 gap-8 py-16 md:py-24 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className={`${titulo} text-[clamp(3.6rem,8vw,7rem)] leading-[0.86]`}>Reserva tu silla</h2>
            <dl className="mt-8 hidden text-[18px] lg:block">
              {[
                ["Corte", c ? `${c.name}, S/ ${c.price}` : null],
                ["Barbero", b?.name],
                ["Día y hora", hora ? `${dias[dia]?.label}, ${hora}` : null],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 border-t py-4" style={{ borderColor: C.botella2 }}>
                  <dt style={{ color: C.niebla }}>{k}</dt>
                  <dd className={v ? "font-semibold first-letter:uppercase" : ""} style={{ color: v ? undefined : C.niebla }}>
                    {v ?? "Por elegir"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="min-w-0 rounded-xl p-5 md:p-9" style={{ background: C.porcelana, color: C.tinta }}>
            {hecho ? (
              <div role="status">
                <div className="relative aspect-[16/10] overflow-hidden rounded-md">
                  {c && (
                    <Image
                      src={fotoCorte(c.id)}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover object-[50%_25%]"
                    />
                  )}
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 240, damping: 16 }}
                    className="absolute bottom-4 left-4 grid size-16 place-items-center rounded-full"
                    style={{ background: C.mostaza, color: C.tinta }}
                  >
                    <Check className="size-8" aria-hidden />
                  </motion.span>
                </div>
                <h3 className={`${titulo} mt-6 text-[clamp(2.8rem,6vw,4.4rem)] leading-[0.9]`}>
                  ¡Te esperamos, {hecho.cliente.split(" ")[0]}!
                </h3>
                <p className="mt-3 text-[18px]">
                  {hecho.corte} con {b?.name}, {hecho.dia.toLowerCase()} a las {hecho.hora}.
                </p>
                <p className="mt-1 text-[16px]" style={{ color: C.humo }}>
                  {hecho.adelanto ? "Adelanto de S/ 10 pagado." : "Pagas en el local."} Te escribiremos por WhatsApp.
                </p>
                <p className="mt-6 text-[16px]">
                  Mira cómo le aparece al dueño en la{" "}
                  <Link href="/demos/barberia/dueno" target="_blank" className="font-semibold underline underline-offset-2">
                    Vista del dueño
                  </Link>
                  .
                </p>
                <button
                  onClick={reiniciar}
                  className="mt-6 min-h-12 rounded-md border-2 px-6 text-[16px] font-semibold"
                  style={{ borderColor: C.botella }}
                >
                  Hacer otra reserva
                </button>
              </div>
            ) : (
              <>
                <div className="flex min-h-11 items-center gap-3">
                  {paso > 0 && (
                    <button
                      aria-label="Paso anterior"
                      onClick={() => setPaso(paso - 1)}
                      className="grid size-11 shrink-0 place-items-center rounded-md border-2"
                      style={{ borderColor: C.linea }}
                    >
                      <ArrowLeft className="size-5" aria-hidden />
                    </button>
                  )}
                  <h3 className={`${titulo} flex-1 text-[34px] leading-none md:text-[42px]`}>
                    {["Elige tu corte", "Elige barbero", "Elige día y hora", "Confirma"][paso]}
                  </h3>
                  <span className="shrink-0 text-[15px] tabular-nums" style={{ color: C.humo }}>
                    Paso {paso + 1} de 4
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={paso}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.22, ease }}
                    className="mt-6"
                  >
                    {paso === 0 && (
                      <div className="grid grid-cols-3 gap-x-2 gap-y-4 md:gap-x-3">
                        {cortes.map((x) => (
                          <button key={x.id} onClick={() => elegirCorte(x.id)} className="flex flex-col text-left">
                            <span
                              className="relative block aspect-square w-full overflow-hidden rounded-md outline-3 outline-offset-2"
                              style={{ outlineStyle: corte === x.id ? "solid" : "none", outlineColor: C.botella }}
                            >
                              <Image
                                src={fotoCorte(x.id)}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 220px, 30vw"
                                className="object-cover object-[50%_20%]"
                              />
                            </span>
                            <span className="mt-2 block text-[15px] leading-tight font-semibold">{x.name}</span>
                            <span className="block text-[15px] tabular-nums" style={{ color: C.humo }}>
                              S/ {x.price}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {paso === 1 && (
                      <div className="grid gap-3 sm:grid-cols-3">
                        {barberos.map((x) => (
                          <button
                            key={x.id}
                            onClick={() => elegirBarbero(x.id)}
                            className="flex items-center gap-4 rounded-md border-2 p-2 text-left transition-colors hover:border-[#0E2B25] sm:block"
                            style={{ borderColor: barbero === x.id ? C.botella : C.linea, background: C.blanco }}
                          >
                            <span className="relative block size-24 shrink-0 overflow-hidden rounded sm:aspect-square sm:size-auto">
                              <Image src={x.cara} alt="" fill sizes="(min-width: 640px) 220px, 96px" className="object-cover" />
                            </span>
                            <span className="block sm:p-2">
                              <span className="block text-[19px] font-semibold">{x.name}</span>
                              <span className="block text-[15px]" style={{ color: C.humo }}>
                                {x.spec}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {paso === 2 && (
                      <div>
                        <div
                          className="flex gap-2 overflow-x-auto pb-2 [&>button]:focus-visible:-outline-offset-4"
                          role="radiogroup"
                          aria-label="Día"
                        >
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
                              className="min-h-12 shrink-0 rounded-md border-2 px-4 text-[16px] font-medium capitalize disabled:opacity-40"
                              style={{
                                borderColor: dia === d.i ? C.botella : C.linea,
                                background: dia === d.i ? C.botella : C.blanco,
                                color: dia === d.i ? C.porcelana : C.tinta,
                              }}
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
                                className="min-h-13 rounded-md border-2 text-[17px] font-medium tabular-nums transition-colors disabled:border-transparent disabled:line-through disabled:opacity-40"
                                style={{
                                  borderColor: busy ? undefined : hora === h ? C.botella : C.linea,
                                  background: busy ? "transparent" : hora === h ? C.mostaza : C.blanco,
                                }}
                              >
                                {h}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          disabled={!hora}
                          onClick={() => setPaso(3)}
                          className="mt-6 min-h-14 w-full rounded-lg text-[17px] font-semibold disabled:opacity-40"
                          style={{ background: C.botella, color: C.porcelana }}
                        >
                          Continuar
                        </button>
                      </div>
                    )}

                    {paso === 3 && c && b && (
                      <div>
                        <div className="flex items-center gap-4">
                          <span className="relative block aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-md">
                            <Image src={fotoCorte(c.id)} alt="" fill sizes="112px" className="object-cover" />
                          </span>
                          <dl className="flex-1 text-[17px]">
                            <dt className="sr-only">Corte</dt>
                            <dd className="font-semibold">
                              {c.name}, {c.min} min
                            </dd>
                            <dt className="sr-only">Barbero y fecha</dt>
                            <dd style={{ color: C.humo }}>
                              Con {b.name}, {dias[dia]?.label.toLowerCase()} a las {hora}
                            </dd>
                            <dt className="sr-only">Precio</dt>
                            <dd className={`${titulo} mt-1 text-[36px] leading-none tabular-nums`}>S/ {c.price}</dd>
                          </dl>
                        </div>
                        <label className="mt-6 block text-[16px] font-medium">
                          Tu nombre
                          <input
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            autoComplete="given-name"
                            className="mt-1.5 min-h-13 w-full rounded-md border-2 px-4 text-[17px] outline-none focus:border-[#0E2B25]"
                            style={{ borderColor: C.linea, background: C.blanco }}
                          />
                        </label>
                        <button
                          onClick={() => setPagando(true)}
                          className="mt-5 min-h-14 w-full rounded-lg text-[17px] font-semibold transition-colors hover:bg-[#ffc84d]"
                          style={{ background: C.mostaza, color: C.tinta }}
                        >
                          Reservar con S/ 10 de adelanto
                        </button>
                        <button
                          onClick={() => confirmar(false)}
                          className="mt-2 min-h-12 w-full rounded-lg text-[16px] font-medium underline underline-offset-4"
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
        </div>
      </section>

      {/* El local */}
      <section id="local" className="grid scroll-mt-12 md:grid-cols-[7fr_5fr]">
        <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[760px]">
          <Image
            src="/demos/barberia/local.webp"
            alt="Sillones de cuero frente a los espejos iluminados del local"
            fill
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover object-[50%_70%]"
          />
        </div>
        <div className="flex flex-col justify-end p-5 py-14 md:p-14" style={{ background: C.mostaza, color: C.tinta }}>
          <h2 className={`${titulo} text-[clamp(3.6rem,7vw,6.4rem)] leading-[0.86]`}>{direccion}</h2>
          <p className="mt-5 text-[19px] leading-relaxed">
            Lunes a sábado, de 10:00 a 20:00.
            <br />
            Domingos descansamos.
          </p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Av.+Brasil+2450+Lima"
            target="_blank"
            rel="noreferrer"
            className="mt-8 flex min-h-14 items-center justify-center gap-2.5 rounded-lg px-7 text-[17px] font-semibold md:self-start"
            style={{ background: C.tinta, color: C.porcelana }}
          >
            <MapPin className="size-5" aria-hidden /> Cómo llegar
          </a>
        </div>
      </section>

      <footer className={`${ancho} pt-14 md:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <p className={`${titulo} text-[clamp(5rem,16vw,14rem)] leading-[0.8]`}>Navaja &amp; Co.</p>
          <a
            href={waLink("Hola Piers, te escribo desde la demo de la barbería Navaja & Co.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-14 items-center gap-2.5 rounded-lg border-2 px-7 text-[17px] font-semibold transition-colors hover:bg-[#0E2B25] hover:text-[#F0F3EE]"
            style={{ borderColor: C.botella }}
          >
            <MessageCircle className="size-5" aria-hidden /> Escríbenos
          </a>
        </div>
        <p className="mt-10 text-center text-[13px]" style={{ color: C.humo }}>
          Navaja &amp; Co. es un local inventado. El botón de WhatsApp abre el chat de PX Studio.
        </p>
        <DemoCredits />
      </footer>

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

"use client";

import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Check, Flame, MapPin, Minus, Plus, Ticket, Users, X } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive, useMounted } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { Cerca } from "@/components/cerca";
import { C, CUPO_GENERAL, KEY, VENDIDAS_GENERAL, boxes, etapas, proximos, type Venta } from "./data";

const ease = [0.16, 1, 0.3, 1] as const;
const tema: Tema = { bg: C.card, fg: C.fg, accent: C.lime, accentFg: C.bg, muted: C.mute, line: C.line };
const general = etapas.find((e) => e.id === "gen")!;

type Compra = { tipo: "entrada"; cantidad: number } | { tipo: "box"; id: string };

function proximoSabado(now: number) {
  const d = new Date(now);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
  d.setHours(23, 0, 0, 0);
  if (d.getTime() < now) d.setDate(d.getDate() + 7);
  return d;
}

function Cuenta() {
  const mounted = useMounted();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(t);
      clearTimeout(first);
    };
  }, []);
  const partes = useMemo(() => {
    if (!mounted || now === null) return ["--", "--", "--", "--"];
    const s = Math.floor(Math.max(0, proximoSabado(now).getTime() - now) / 1000);
    return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
  }, [mounted, now]);
  return (
    <div className="flex gap-2" role="timer" aria-label="Tiempo para que empiece la fiesta">
      {partes.map((p, i) => (
        <div key={i} className="min-w-16 rounded-2xl border border-white/15 bg-black/40 px-3 py-2 text-center backdrop-blur">
          <span className="block font-display text-[28px] leading-none tabular-nums">{p}</span>
          <span className="mt-1 block text-[11px] tracking-[0.18em] text-white/70 uppercase">{["días", "hrs", "min", "seg"][i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Discoteca() {
  const ventas = useLive<Venta>(KEY);
  const [cantidad, setCantidad] = useState(2);
  const [compra, setCompra] = useState<Compra | null>(null);
  const [pase, setPase] = useState<{ venta: Venta; qr: string } | null>(null);

  const vendidasLive = ventas.items.filter((v) => v.tipo === "entrada").reduce((a, v) => a + v.cantidad, 0);
  const quedan = Math.max(0, CUPO_GENERAL - VENDIDAS_GENERAL - vendidasLive);
  const boxVendidos = (b: (typeof boxes)[number]) => b.vendidos + ventas.items.filter((v) => v.tipo === "box" && v.detalle === `Box ${b.name}`).length;

  const resumen = useMemo(() => {
    if (!compra) return null;
    if (compra.tipo === "entrada") return { monto: compra.cantidad * general.price, concepto: `${compra.cantidad} entrada${compra.cantidad > 1 ? "s" : ""} General · Noche Neón`, detalle: "General", cantidad: compra.cantidad };
    const b = boxes.find((x) => x.id === compra.id)!;
    return { monto: b.price, concepto: `Box ${b.name} · ${b.personas} personas · Noche Neón`, detalle: `Box ${b.name}`, cantidad: 1 };
  }, [compra]);

  async function aprobado(metodo: string) {
    if (!compra || !resumen) return;
    const venta: Venta = {
      id: shortId(),
      hora: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
      tipo: compra.tipo,
      detalle: resumen.detalle,
      cantidad: resumen.cantidad,
      total: resumen.monto,
      metodo,
      cliente: "Cliente web",
      live: true,
    };
    ventas.add(venta);
    const qr = await QRCode.toDataURL(`NEON-${venta.id}-${venta.detalle}`, { margin: 1, width: 360, color: { dark: "#0A0A0B", light: "#D7FF3A" } });
    setCompra(null);
    setPase({ venta, qr });
  }

  return (
    <div style={{ background: C.bg, color: C.fg }} className="min-h-screen overflow-x-clip">
      {/* FLYER héroe sobre foto duotono */}
      <section className="relative isolate flex min-h-[94svh] flex-col overflow-hidden">
        <motion.div className="absolute inset-0 -z-20" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease }}>
          <Image src="/demos/discoteca/multitud.webp" alt="" fill fetchPriority="high" loading="eager" quality={55} sizes="100vw" className="object-cover grayscale" />
        </motion.div>
        <div className="absolute inset-0 -z-10 mix-blend-multiply" style={{ background: `linear-gradient(160deg, ${C.pink}, #3B0CA8 55%, ${C.bg})` }} />
        <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, transparent 40%, ${C.bg})` }} />

        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <span className="font-display text-[20px] tracking-tight">ÓRBITA<span style={{ color: C.lime }}>.</span></span>
          <span className="flex items-center gap-1.5 text-[13px] text-white/80"><MapPin className="size-4" aria-hidden /> Barranco</span>
        </div>

        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-12">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: C.lime, color: C.bg }}>
            <Flame className="size-4" aria-hidden /> Este sábado · 23:00
          </motion.p>
          <h1 className="mt-5 font-display text-[clamp(3.6rem,15vw,12rem)] leading-[0.8] tracking-[-0.05em] uppercase">
            {["Noche", "Neón"].map((t, i) => (
              <span key={t} className="block overflow-hidden pt-[0.14em]">
                <motion.span className="block" initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.15 + i * 0.12, ease }} style={i ? { color: C.lime } : undefined}>
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-5 text-[18px] text-white/85">DJ Mateo Ríos · Reggaetón, guaracha y electrónica hasta las 5 a.m.</p>
          <div className="mt-7 flex flex-wrap items-end gap-5">
            <Cuenta />
            <a href="#entradas" className="flex min-h-14 items-center gap-2 rounded-full px-7 text-[17px] font-bold" style={{ background: C.lime, color: C.bg }}>
              <Ticket className="size-5" aria-hidden /> Comprar desde S/ {general.price}
            </a>
          </div>
        </div>
      </section>

      {/* Marquee de urgencia */}
      <div className="overflow-hidden border-y py-3" style={{ borderColor: C.line, background: C.lime, color: C.bg }} aria-hidden>
        <div className="marquee flex w-max gap-10 font-display text-[18px] uppercase">
          {[0, 1].flatMap((k) => ["Preventa agotada", `Quedan ${quedan} entradas General`, "Boxes Gold casi llenos", "Entrada en puerta S/ 45"].map((t) => <span key={`${k}-${t}`}>{t} ✦</span>))}
        </div>
      </div>

      {/* ENTRADAS con precio por etapas */}
      <section id="entradas" className="mx-auto max-w-6xl scroll-mt-14 px-5 py-20">
        <h2 className="font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-none uppercase">Entradas</h2>
        <ol className="mt-8 grid gap-3 md:grid-cols-3">
          {etapas.map((e) => (
            <li key={e.id} className="relative overflow-hidden rounded-[26px] border p-6" style={{ borderColor: e.estado === "activa" ? C.lime : C.line, background: C.card }}>
              <p className="text-[13px] tracking-[0.16em] uppercase" style={{ color: C.mute }}>{e.name}</p>
              <p className={`mt-2 font-display text-[48px] leading-none ${e.estado === "agotada" ? "line-through decoration-2" : ""}`} style={e.estado === "agotada" ? { color: C.mute } : undefined}>S/ {e.price}</p>
              <p className="mt-3 text-[14px] font-semibold" style={{ color: e.estado === "activa" ? C.lime : C.mute }}>
                {e.estado === "agotada" ? "Agotada" : e.estado === "activa" ? `Quedan ${quedan} de ${CUPO_GENERAL}` : "Solo si sobran cupos"}
              </p>
              {e.estado === "activa" && (
                <div className="mt-4 h-2 overflow-hidden rounded-full" style={{ background: C.line }} role="progressbar" aria-label="Entradas General vendidas" aria-valuenow={CUPO_GENERAL - quedan} aria-valuemin={0} aria-valuemax={CUPO_GENERAL}>
                  <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${C.lime}, ${C.pink})` }} initial={{ width: 0 }} animate={{ width: `${((CUPO_GENERAL - quedan) / CUPO_GENERAL) * 100}%` }} transition={{ duration: 1.2, ease }} />
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-[26px] p-5 sm:flex-row sm:items-center" style={{ background: C.card }}>
          <div className="flex items-center gap-4">
            <button aria-label="Una entrada menos" onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="grid size-12 place-items-center rounded-full border" style={{ borderColor: C.line }}><Minus className="size-4" aria-hidden /></button>
            <motion.span key={cantidad} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="w-10 text-center font-display text-[32px] tabular-nums" aria-live="polite">{cantidad}</motion.span>
            <button aria-label="Una entrada más" onClick={() => setCantidad(Math.max(1, Math.min(10, quedan, cantidad + 1)))} className="grid size-12 place-items-center rounded-full border" style={{ borderColor: C.line }}><Plus className="size-4" aria-hidden /></button>
            <span className="text-[15px]" style={{ color: C.mute }}>entradas General</span>
          </div>
          <button disabled={quedan === 0} onClick={() => setCompra({ tipo: "entrada", cantidad: Math.min(cantidad, quedan) })} className="min-h-14 rounded-full px-8 text-[17px] font-bold disabled:opacity-40" style={{ background: C.lime, color: C.bg }}>
            {quedan === 0 ? "Agotado" : `Pagar S/ ${Math.min(cantidad, quedan) * general.price}`}
          </button>
        </div>
      </section>

      {/* BOX */}
      <section className="relative isolate overflow-hidden py-20">
        <Cerca className="absolute inset-0 -z-20"><Image src="/demos/discoteca/coctel.webp" alt="" fill sizes="100vw" className="object-cover opacity-30" /></Cerca>
        <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, ${C.bg}, ${C.bg}cc 30%, ${C.bg}cc 70%, ${C.bg})` }} />
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-none uppercase">Box para tu grupo</h2>
          <p className="mt-3 text-[17px]" style={{ color: C.mute }}>Botella, mesa y entradas en un solo pago. Sin colas.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {boxes.map((b, i) => {
              const libres = b.total - boxVendidos(b);
              return (
                <motion.article key={b.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.1, duration: 0.7, ease }} whileHover={{ y: -6 }} className="relative flex flex-col rounded-[28px] border p-6 backdrop-blur" style={{ borderColor: b.destacado ? C.lime : C.line, background: `${C.card}e6` }}>
                  {b.destacado && <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-[12px] font-bold uppercase" style={{ background: C.lime, color: C.bg }}>El más pedido</span>}
                  <p className="font-display text-[30px] uppercase">{b.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[14px]" style={{ color: C.mute }}><Users className="size-4" aria-hidden /> Hasta {b.personas} personas</p>
                  <p className="mt-5 font-display text-[44px] leading-none">S/ {b.price}</p>
                  <p className="mt-1 text-[13px]" style={{ color: C.mute }}>S/ {Math.round(b.price / b.personas)} por persona</p>
                  <ul className="mt-5 space-y-2 text-[15px]">
                    {b.incluye.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0" style={{ color: C.lime }} aria-hidden />{x}</li>)}
                  </ul>
                  <p className="mt-6 text-[14px] font-semibold" style={{ color: libres <= 2 ? C.pink : C.mute }}>{libres <= 0 ? "Agotado" : `Quedan ${libres} de ${b.total}`}</p>
                  <button disabled={libres <= 0} onClick={() => setCompra({ tipo: "box", id: b.id })} className="mt-3 min-h-13 rounded-full text-[16px] font-bold disabled:opacity-40" style={b.destacado ? { background: C.lime, color: C.bg } : { border: `1px solid ${C.fg}` }}>
                    Reservar box {b.name}
                  </button>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Galería */}
      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 py-16 md:grid-cols-4" aria-label="Fotos de fiestas anteriores">
        {[["pista-2", "Pista llena con luces láser"], ["neon", "Letrero de neón en la barra"], ["pantalla", "DJ frente a la pantalla de luces"], ["luces", "Luces de colores sobre la multitud"]].map(([f, alt], i) => (
          <motion.div key={f} initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease }} className="relative aspect-[3/4] overflow-hidden rounded-[22px]">
            <Cerca className="absolute inset-0"><Image src={`/demos/discoteca/${f}.webp`} alt={alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition-transform duration-700 hover:scale-105" /></Cerca>
          </motion.div>
        ))}
      </section>

      {/* Próximos Eventos */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] uppercase">Próximas fechas</h2>
        <div className="-mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-4" tabIndex={0} role="region" aria-label="Próximas fechas, desliza para ver más">
          {proximos.map((e) => (
            <article key={e.id} className="relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-[26px] sm:w-[340px]">
              <Cerca className="absolute inset-0"><Image src={e.img} alt="" fill sizes="340px" className="object-cover" /></Cerca>
              <div className="absolute inset-0 flex flex-col justify-end p-5" style={{ background: `linear-gradient(180deg, transparent 35%, ${C.bg}f2)` }}>
                <p className="text-[13px] font-bold" style={{ color: C.lime }}>{e.fecha}</p>
                <h3 className="mt-1 font-display text-[24px] leading-tight uppercase">{e.name}</h3>
                <p className="text-[14px] text-white/80">{e.dj}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <DemoCredits dark />

      {resumen && <PagoSimulado open={!!compra} monto={resumen.monto} concepto={resumen.concepto} tema={tema} onClose={() => setCompra(null)} onAprobado={aprobado} />}

      {/* Pase con QR */}
      <AnimatePresence>
        {pase && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-label="Tu pase" initial={{ rotateX: 60, y: 60, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 18 }} className="relative w-full max-w-sm overflow-hidden rounded-[30px]" style={{ background: C.lime, color: C.bg }}>
              <button aria-label="Cerrar" onClick={() => setPase(null)} className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-black/10"><X className="size-4" aria-hidden /></button>
              <div className="p-6">
                <p className="text-[12px] font-bold tracking-[0.2em] uppercase">Órbita · Sáb 23:00</p>
                <p className="mt-1 font-display text-[40px] leading-none uppercase">Noche Neón</p>
                <p className="mt-3 text-[15px] font-semibold">{pase.venta.detalle} · {pase.venta.tipo === "entrada" ? `${pase.venta.cantidad} persona${pase.venta.cantidad > 1 ? "s" : ""}` : "mesa reservada"}</p>
              </div>
              <div className="relative border-t-2 border-dashed border-black/30 p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pase.qr} alt={`Código QR del pase ${pase.venta.id}`} className="mx-auto size-52 rounded-2xl" />
                <p className="mt-3 text-center font-mono text-[14px] font-bold">#{pase.venta.id}</p>
                <p className="mt-1 text-center text-[13px]">Muéstralo en puerta. También te llegó por WhatsApp.</p>
              </div>
              <div className="bg-black p-4 text-center text-[13px] text-white">
                La venta ya está en la{" "}
                <Link href="/demos/discoteca/dueno" target="_blank" className="font-semibold underline underline-offset-2" style={{ color: C.lime }}>Vista del dueño</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

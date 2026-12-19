"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Bike, ChefHat, Clock, MapPin, Minus, PackageCheck, Plus, Star, X } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { Cerca } from "@/components/cerca";
import { C, KEY, cats, estados, menu, zonas, type Cat, type Pedido } from "./data";

const pen = (n: number) => `S/ ${n.toFixed(2)}`;
const tema: Tema = { bg: C.paper, fg: C.ink, accent: C.red, accentFg: "#fff", muted: C.brown, line: C.line };
const ease = [0.16, 1, 0.3, 1] as const;

export function Brosteria() {
  const [cat, setCat] = useState<Cat>("combos");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [hoja, setHoja] = useState(false);
  const [zona, setZona] = useState("z1");
  const [nombre, setNombre] = useState("");
  const [pagando, setPagando] = useState(false);
  const [seguimiento, setSeguimiento] = useState<string | null>(null);
  const [bump, setBump] = useState(0);
  const pedidos = useLive<Pedido>(KEY);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => ({ item: menu.find((m) => m.id === id)!, q })),
    [cart],
  );
  const count = lines.reduce((a, l) => a + l.q, 0);
  const subtotal = lines.reduce((a, l) => a + l.q * l.item.price, 0);
  const z = zonas.find((x) => x.id === zona)!;
  const total = subtotal + z.fee;

  const add = (id: string, d: number) => {
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));
    if (d > 0) setBump((b) => b + 1);
  };

  function confirmar(pago: string) {
    const id = shortId();
    const now = new Date();
    pedidos.add({
      id,
      hora: now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
      cliente: nombre.trim() || "Cliente web",
      zona: z.label,
      items: lines.map((l) => ({ name: l.item.name, q: l.q })),
      total,
      pago,
      estado: "nuevo",
      live: true,
    });
    setPagando(false);
    setHoja(false);
    setCart({});
    setSeguimiento(id);
  }

  const pedidoActual = pedidos.items.find((p) => p.id === seguimiento);

  return (
    <div style={{ background: C.cream, color: C.ink }} className="min-h-screen font-display">
      {/* HERO con foto a sangre */}
      <section ref={heroRef} className="relative isolate flex min-h-[88svh] flex-col overflow-hidden">
        <motion.div className="absolute inset-0 -z-10" style={{ y: imgY, scale: imgScale }}>
          <Image
            src="/demos/brosteria/pollo-crocante.webp"
            alt=""
            fill
            fetchPriority="high"
            loading="eager"
            quality={55}
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
        <div
          className="absolute inset-0 -z-10"
          style={{ background: `linear-gradient(180deg, ${C.ink}cc 0%, ${C.ink}33 40%, ${C.ink}ee 100%)` }}
        />

        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 text-white">
          <div className="leading-none">
            <p className="text-[22px] font-extrabold tracking-tight">Don Lucho</p>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.22em] uppercase opacity-80">Broaster · Pueblo Libre · 1998</p>
          </div>
          <p className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-semibold backdrop-blur">
            <span className="size-2 rounded-full bg-[#5BE37D]" aria-hidden /> Abierto hasta 23:00
          </p>
        </header>

        <div className="mx-auto mt-auto w-full max-w-6xl px-5 pb-14 text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-5 flex flex-wrap gap-2 text-[13px] font-semibold"
          >
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5" style={{ color: C.ink }}>
              <Star className="size-3.5 fill-current" style={{ color: C.mustard }} aria-hidden /> 4.8 · 1,240 reseñas
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
              <Clock className="size-3.5" aria-hidden /> 30–40 min
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
              <Bike className="size-3.5" aria-hidden /> Delivery desde S/ 4
            </span>
          </motion.div>
          <h1 className="text-[clamp(3.4rem,11vw,8.5rem)] leading-[0.82] font-extrabold tracking-[-0.045em]">
            {["Crocante", "de verdad."].map((t, i) => (
              <span key={t} className="block overflow-hidden pb-2">
                <motion.span
                  className="block"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease }}
                  style={{ color: i ? C.mustard : undefined }}
                >
                  {t}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.a
            href="#carta"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 inline-flex min-h-13 items-center gap-2 rounded-full px-7 text-[17px] font-bold text-white transition-transform hover:-translate-y-0.5"
            style={{ background: C.red }}
          >
            Pedir ahora <ArrowRight className="size-5" aria-hidden />
          </motion.a>
        </div>
      </section>

      {/* FLYER de promoción */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <motion.div
          initial={{ opacity: 0, rotate: -3, y: 30 }}
          whileInView={{ opacity: 1, rotate: -1.2, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease }}
          className="relative grid overflow-hidden rounded-[32px] md:grid-cols-[1.1fr_1fr]"
          style={{ background: C.mustard }}
        >
          <div className="relative z-10 p-8 md:p-12">
            <p
              className="inline-block rounded-full px-3 py-1 text-[12px] font-extrabold tracking-[0.18em] uppercase"
              style={{ background: C.ink, color: C.mustard }}
            >
              Solo martes
            </p>
            <p className="mt-7 text-[clamp(4.5rem,14vw,9rem)] leading-[0.8] font-extrabold tracking-[-0.06em]" style={{ color: C.redDeep }}>
              2x1
            </p>
            <p className="mt-6 text-[clamp(1.6rem,4vw,2.6rem)] leading-none font-extrabold tracking-tight">en Alitas BBQ</p>
            <p className="mt-4 max-w-xs text-[15px] font-semibold" style={{ color: C.brown }}>
              Pide 8, te llevas 16. Solo pidiendo por la web, hasta las 23:00.
            </p>
            <button
              onClick={() => {
                setCat("alitas");
                document.getElementById("carta")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[15px] font-bold"
              style={{ background: C.ink, color: C.cream }}
            >
              Quiero la promo <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
          <div className="relative min-h-[260px]">
            <Cerca className="absolute inset-0">
              <Image
                src="/demos/brosteria/alitas-bbq.webp"
                alt="Alitas BBQ glaseadas"
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover"
              />
            </Cerca>
            <div
              className="absolute inset-y-0 left-0 w-24 md:w-32"
              style={{ background: `linear-gradient(90deg, ${C.mustard}, transparent)` }}
            />
            <span
              className="absolute top-6 right-6 grid size-24 rotate-12 place-items-center rounded-full text-center text-[13px] leading-tight font-extrabold text-white"
              style={{ background: C.red }}
            >
              AHORRA
              <br />
              S/ 24.90
            </span>
          </div>
        </motion.div>
      </section>

      {/* Categorías */}
      <nav
        id="carta"
        aria-label="Categorías de la carta"
        className="sticky top-12 z-30 scroll-mt-12 border-y backdrop-blur"
        style={{ background: `${C.cream}ee`, borderColor: C.line }}
      >
        <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-5 py-2.5">
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              aria-pressed={cat === c.id}
              className="relative min-h-11 shrink-0 rounded-full px-5 text-[15px] font-bold"
              style={{ color: cat === c.id ? C.cream : C.ink }}
            >
              {cat === c.id && (
                <motion.span
                  layoutId="cat-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: C.ink }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Carta con fotos */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-36">
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {menu
              .filter((m) => m.cat === cat)
              .map((m, i) => {
                const q = cart[m.id] ?? 0;
                return (
                  <motion.article
                    key={m.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.5, ease } }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="group flex flex-col overflow-hidden rounded-[26px] shadow-[0_20px_40px_-28px_rgba(36,18,10,0.5)]"
                    style={{ background: C.paper }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Cerca className="absolute inset-0">
                        <Image
                          src={m.img}
                          alt={m.name}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        />
                      </Cerca>
                      {m.tag && (
                        <span
                          className="absolute top-3 left-3 rounded-full px-3 py-1 text-[12px] font-extrabold uppercase"
                          style={{ background: m.tag.includes("2x1") ? C.mustard : C.paper, color: C.ink }}
                        >
                          {m.tag}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-[22px] leading-tight font-extrabold tracking-tight">{m.name}</h3>
                      <p className="mt-1.5 text-[15px] leading-snug font-medium" style={{ color: C.brown }}>
                        {m.desc}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-5">
                        <span className="text-[22px] font-extrabold">{pen(m.price)}</span>
                        {q === 0 ? (
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            onClick={() => add(m.id, 1)}
                            aria-label={`Agregar ${m.name}`}
                            className="flex min-h-11 items-center gap-1.5 rounded-full px-5 text-[15px] font-bold text-white"
                            style={{ background: C.red }}
                          >
                            <Plus className="size-4" aria-hidden /> Agregar
                          </motion.button>
                        ) : (
                          <div className="flex items-center gap-2 rounded-full p-1" style={{ background: C.ink, color: C.cream }}>
                            <button
                              aria-label={`Quitar un ${m.name}`}
                              onClick={() => add(m.id, -1)}
                              className="grid size-10 place-items-center rounded-full bg-white/10"
                            >
                              <Minus className="size-4" aria-hidden />
                            </button>
                            <motion.span
                              key={q}
                              initial={{ y: -8, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              className="w-5 text-center text-[16px] font-bold"
                              aria-live="polite"
                            >
                              {q}
                            </motion.span>
                            <button
                              aria-label={`Agregar otro ${m.name}`}
                              onClick={() => add(m.id, 1)}
                              className="grid size-10 place-items-center rounded-full bg-white/10"
                            >
                              <Plus className="size-4" aria-hidden />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
          </AnimatePresence>
        </motion.div>
      </section>

      <DemoCredits />

      {/* Botón del pedido */}
      <AnimatePresence>
        {count > 0 && !hoja && (
          <motion.button
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={() => setHoja(true)}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex min-h-15 max-w-md items-center justify-between rounded-full py-3 pr-3 pl-6 text-[16px] font-bold text-white shadow-2xl"
            style={{ background: C.ink }}
          >
            <span className="flex items-center gap-3">
              <motion.span
                key={bump}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="grid size-8 place-items-center rounded-full text-[14px]"
                style={{ background: C.mustard, color: C.ink }}
              >
                {count}
              </motion.span>
              Ver mi pedido
            </span>
            <span className="rounded-full px-4 py-2.5" style={{ background: C.red }}>
              {pen(subtotal)}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Hoja del pedido */}
      <AnimatePresence>
        {hoja && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHoja(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Tu pedido"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90vh] max-w-lg overflow-y-auto rounded-t-[30px] p-6"
              style={{ background: C.paper }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[28px] font-extrabold tracking-tight">Tu pedido</h2>
                <button
                  aria-label="Cerrar"
                  onClick={() => setHoja(false)}
                  className="grid size-11 place-items-center rounded-full"
                  style={{ background: C.line }}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              <ul className="mt-3 space-y-3">
                {lines.map((l) => (
                  <li key={l.item.id} className="flex items-center gap-3">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl">
                      <Image src={l.item.img} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="flex-1 text-[15px] font-bold leading-tight">
                      {l.q} × {l.item.name}
                    </span>
                    <span className="text-[15px] font-bold">{pen(l.q * l.item.price)}</span>
                  </li>
                ))}
              </ul>

              <fieldset className="mt-6">
                <legend className="text-[13px] font-extrabold tracking-[0.14em] uppercase" style={{ color: C.brown }}>
                  Entrega
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {zonas.map((x) => (
                    <button
                      key={x.id}
                      aria-pressed={zona === x.id}
                      onClick={() => setZona(x.id)}
                      className="min-h-14 rounded-2xl border-2 px-3 py-2 text-left text-[14px] font-bold transition-colors"
                      style={{ borderColor: zona === x.id ? C.ink : C.line, background: zona === x.id ? "#fff" : "transparent" }}
                    >
                      {x.label}
                      <span className="block text-[12px] font-semibold" style={{ color: C.brown }}>
                        {x.fee ? `+ ${pen(x.fee)}` : "Gratis"}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block text-[13px] font-extrabold tracking-[0.14em] uppercase" style={{ color: C.brown }}>
                Tu nombre
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  autoComplete="given-name"
                  placeholder="Para saber de quién es el pedido"
                  className="mt-2 w-full rounded-2xl border-2 bg-white px-4 py-3 text-[16px] font-semibold tracking-normal normal-case outline-none focus:border-[#24120A]"
                  style={{ borderColor: C.line, color: C.ink }}
                />
              </label>

              <div className="mt-6 flex items-end justify-between border-t pt-4" style={{ borderColor: C.line }}>
                <span className="text-[14px] font-semibold" style={{ color: C.brown }}>
                  Total{z.fee ? " con delivery" : ""}
                </span>
                <span className="text-[32px] font-extrabold">{pen(total)}</span>
              </div>
              <button
                onClick={() => setPagando(true)}
                className="mt-4 flex min-h-14 w-full items-center justify-center rounded-full text-[17px] font-bold text-white"
                style={{ background: C.red }}
              >
                Ir a pagar
              </button>
              <button
                onClick={() => confirmar("Efectivo")}
                className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full text-[15px] font-bold"
                style={{ color: C.ink }}
              >
                Pagar en efectivo al recibir
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <PagoSimulado
        open={pagando}
        monto={total}
        concepto={`Pedido Don Lucho · ${count} producto${count > 1 ? "s" : ""}`}
        tema={tema}
        onClose={() => setPagando(false)}
        onAprobado={confirmar}
      />

      {/* Seguimiento del pedido en vivo */}
      <AnimatePresence>
        {pedidoActual && (
          <motion.div
            className="fixed inset-0 z-[60] grid place-items-end bg-black/50 sm:place-items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Seguimiento del pedido"
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              className="w-full max-w-md rounded-t-[30px] p-6 sm:rounded-[30px]"
              style={{ background: C.paper }}
            >
              <p className="text-[12px] font-extrabold tracking-[0.16em] uppercase" style={{ color: C.brown }}>
                Pedido #{pedidoActual.id}
              </p>
              <h2 className="mt-1 text-[28px] leading-tight font-extrabold tracking-tight">
                {pedidoActual.estado === "entregado" ? "¡Buen provecho!" : "¡Recibimos tu pedido!"}
              </h2>
              <ol className="mt-6 space-y-4" aria-live="polite">
                {[
                  { id: "nuevo", label: "Pedido recibido", Icon: PackageCheck },
                  { id: "cocina", label: "En cocina", Icon: ChefHat },
                  { id: "camino", label: "En camino", Icon: Bike },
                  { id: "entregado", label: "Entregado", Icon: MapPin },
                ].map((s, i) => {
                  const actual = estados.findIndex((e) => e.id === pedidoActual.estado);
                  const done = i <= actual;
                  return (
                    <li key={s.id} className="flex items-center gap-3">
                      <motion.span
                        animate={{
                          background: done ? C.red : "#24120A14",
                          color: done ? "#fff" : C.brown,
                          scale: i === actual ? [1, 1.12, 1] : 1,
                        }}
                        transition={{ duration: 0.5 }}
                        className="grid size-10 place-items-center rounded-full"
                      >
                        <s.Icon className="size-5" aria-hidden />
                      </motion.span>
                      <span className={`text-[16px] font-bold ${done ? "" : "opacity-45"}`}>{s.label}</span>
                    </li>
                  );
                })}
              </ol>
              {pedidoActual.estado === "nuevo" && (
                <p className="mt-6 rounded-2xl p-4 text-[14px] font-semibold" style={{ background: "#24120A0d" }}>
                  Abre la{" "}
                  <Link href="/demos/brosteria/dueno" target="_blank" className="underline underline-offset-2" style={{ color: C.red }}>
                    Vista del dueño
                  </Link>{" "}
                  en otra pestaña: tu pedido ya está ahí. Muévelo a cocina y mira cómo cambia aquí.
                </p>
              )}
              <button
                onClick={() => setSeguimiento(null)}
                className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full text-[15px] font-bold"
                style={{ background: C.ink, color: C.cream }}
              >
                Seguir viendo la carta
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

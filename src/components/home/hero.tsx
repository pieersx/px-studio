"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { demos } from "@/lib/catalog";
import { site, waLink } from "@/lib/site";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });

  return (
    <section
      className="relative mx-auto grid min-h-[100svh] max-w-[1280px] items-center gap-12 px-5 pt-28 pb-16 md:px-10 lg:grid-cols-[1.15fr_1fr]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      <div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-8 flex items-center gap-2 font-mono text-[12px] tracking-wide text-ink-2 uppercase"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-signal" />
          </span>
          Agenda abierta · enero 2027 · {site.city}
        </motion.p>

        <h1 className="font-serif text-[clamp(3rem,8.2vw,7.4rem)] leading-[0.92] tracking-[-0.02em]">
          {["Webs que venden", "mientras tú", "atiendes."].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-1">
              <motion.span
                className={`block ${i === 1 ? "italic text-ink-2" : ""}`}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease }}
          className="mt-8 max-w-[34rem] text-[17px] leading-relaxed text-ink-2"
        >
          Diseño y programo páginas y sistemas para brosterías, barberías, discotecas y negocios que
          quieren recibir pedidos, reservas y pagos sin depender del teléfono.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.62, ease }}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <a
            href="#trabajo"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-paper"
          >
            Ver demos por rubro
            <ArrowDownRight className="size-4 transition-transform group-hover:rotate-[-45deg]" />
          </a>
          <a
            href={waLink("Hola Piers, vi tu portafolio y quiero conversar sobre mi negocio.")}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-ink/20 px-6 py-3.5 text-[15px] font-medium transition-colors hover:border-ink"
          >
            Escribir por WhatsApp
          </a>
        </motion.div>
      </div>

      {/* Pila de demos que sigue al puntero */}
      <div className="relative hidden h-[560px] lg:block" aria-hidden>
        {demos.map((d, i) => (
          <HeroCard key={d.slug} i={i} sx={sx} sy={sy} demo={d} />
        ))}
      </div>
    </section>
  );
}

function HeroCard({
  i,
  sx,
  sy,
  demo,
}: {
  i: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  demo: (typeof demos)[number];
}) {
  const depth = (i + 1) * 14;
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);
  const pos = [
    { top: 10, left: 40, rotate: -6 },
    { top: 150, left: 170, rotate: 4 },
    { top: 300, left: 20, rotate: -2 },
  ][i];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: pos.rotate }}
      transition={{ duration: 1, delay: 0.35 + i * 0.12, ease }}
      style={{ x, y, top: pos.top, left: pos.left, background: demo.bg, color: demo.fg }}
      className="absolute w-[330px] rounded-[22px] p-5 shadow-[0_30px_60px_-25px_rgba(20,19,16,0.45)]"
    >
      <Link href={`/demos/${demo.slug}`} tabIndex={-1} className="block">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] opacity-70">
          <span>{demo.rubro}</span>
          <span>{demo.paquete}</span>
        </div>
        <div className="mt-10 text-[30px] leading-none font-semibold tracking-tight">{demo.nombre}</div>
        <div className="mt-6 flex gap-2">
          {demo.funciones.slice(0, 2).map((f) => (
            <span
              key={f}
              className="rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ background: demo.accent, color: demo.bg }}
            >
              {f}
            </span>
          ))}
        </div>
      </Link>
    </motion.div>
  );
}

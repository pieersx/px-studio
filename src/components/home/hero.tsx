"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { demos } from "@/lib/catalog";
import { site, waLink } from "@/lib/site";
import { Phone } from "./phone";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });

  return (
    <section
      className="relative mx-auto grid min-h-[100svh] max-w-[1280px] items-center gap-14 px-5 pt-28 pb-16 md:px-10 lg:grid-cols-[1fr_1.05fr]"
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
                className={`block ${i === 1 ? "text-ink-2 italic" : ""}`}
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
          className="mt-8 max-w-[30rem] text-[18px] leading-relaxed text-ink-2"
        >
          Pedidos, reservas y entradas con pago, para tu negocio.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.62, ease }}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <a
            href="#trabajo"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper"
          >
            Probar las demos
            <ArrowDownRight className="size-4 transition-transform group-hover:rotate-[-45deg]" aria-hidden />
          </a>
          <a
            href={waLink("Hola Piers, vi tu portafolio y quiero conversar sobre mi negocio.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 text-[15px] font-medium transition-colors hover:border-ink"
          >
            WhatsApp
          </a>
        </motion.div>
      </div>

      {/* Tres celulares con las demos reales */}
      <div className="relative mx-auto h-[440px] w-full max-w-[560px] sm:h-[560px]">
        {demos.map((d, i) => (
          <HeroPhone key={d.slug} i={i} sx={sx} sy={sy} slug={d.slug} captura={d.captura} nombre={d.nombre} />
        ))}
      </div>
    </section>
  );
}

const poses = [
  { left: "0%", top: 60, rotate: -8, z: 1 },
  { left: "31%", top: 0, rotate: 0, z: 3 },
  { left: "62%", top: 70, rotate: 8, z: 2 },
];

function HeroPhone({
  i,
  sx,
  sy,
  slug,
  captura,
  nombre,
}: {
  i: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  slug: string;
  captura: string;
  nombre: string;
}) {
  const depth = [10, 22, 14][i];
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);
  const pose = poses[i];
  return (
    <motion.div
      initial={{ y: 60, rotate: 0 }}
      animate={{ y: 0, rotate: pose.rotate }}
      transition={{ duration: 1.1, delay: 0.3 + i * 0.12, ease }}
      style={{ x, y, left: pose.left, top: pose.top, zIndex: pose.z }}
      className="absolute w-[38%]"
    >
      <div className="flotar transition-transform duration-500 hover:scale-[1.04]" style={{ animationDuration: `${5 + i}s` }}>
        <Link
          href={`/demos/${slug}`}
          aria-label={`Abrir la demo ${nombre}`}
          className="block rounded-[2.4rem] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-signal"
        >
          <Phone src={captura} alt="" eager high={i === 1} />
        </Link>
      </div>
    </motion.div>
  );
}

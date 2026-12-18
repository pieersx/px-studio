"use client";

import Image from "next/image";
import { Cerca } from "@/components/cerca";
import dynamic from "next/dynamic";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";

// Dirección B · Editorial nocturno: Barranco a la una de la mañana.

// GSAP y Lenis llegan después del primer pintado: no frenan el titular.
const Movimiento = dynamic(() => import("./movimiento"), { ssr: false });

const N = { noche: "#0F1B3D", hondo: "#08112A", tarjeta: "#16244D", sodio: "#F4A640", neblina: "#C7CCD6", blanco: "#FFFFFF" };

function Hero() {
  const ref = useRef<HTMLElement>(null);


  function farol(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--fy", `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <section ref={ref} onPointerMove={farol} className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden px-6 pt-24 pb-14 sm:px-12" style={{ background: N.noche }}>
      {/* Luz de farol de sodio que sigue al dedo */}
      <div className="farol absolute inset-0 -z-10" aria-hidden />
      <div className="ruido absolute inset-0 -z-10 opacity-[0.18] mix-blend-overlay" aria-hidden />

      <p className="despues mb-auto text-[17px] text-white/80">Órbita, Barranco</p>

      <h1 aria-label="Barranco se queda despierto hasta las cinco." className="titular max-w-[11ch] font-[family-name:var(--font-gambetta)] text-[clamp(3.2rem,14vw,8.5rem)] leading-[0.94] tracking-[-0.02em] text-white">
        {"Barranco se queda despierto hasta las cinco.".split(" ").map((p, i) => (
          <span key={i}>
            <span className="palabra" aria-hidden>
              <span style={{ animationDelay: `${60 + i * 45}ms` }}>{p}</span>
            </span>{" "}
          </span>
        ))}
      </h1>
      <p className="despues mt-6 max-w-[30ch] text-[18px] leading-relaxed" style={{ color: N.neblina }}>
        Sábado 19 de diciembre. DJ Mateo Ríos desde la una.
      </p>
      <a href="#entrada" className="despues mt-8 inline-flex min-h-14 w-fit items-center rounded-full px-7 text-[17px] font-semibold focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white" style={{ background: N.sodio, color: N.hondo }}>
        Comprar Entrada
      </a>
    </section>
  );
}

function Foto() {
  const ref = useRef<HTMLElement>(null);

  return (
    <section ref={ref} className="foto relative h-[110svh]" style={{ background: N.noche }}>
      <div className="marco sticky top-0 h-svh overflow-hidden">
        <Cerca className="foto-img absolute inset-0">
          <Image src="/demos/discoteca/pantalla.webp" alt="El DJ frente a la pared de luces de Órbita" fill sizes="100vw" className="object-cover grayscale contrast-125 brightness-110" />
        </Cerca>
        <div className="absolute inset-0 mix-blend-color" style={{ background: N.noche }} aria-hidden />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${N.noche}00 40%, ${N.noche} 92%)` }} aria-hidden />
        <div className="absolute inset-0 mix-blend-screen" style={{ background: `radial-gradient(45% 35% at 72% 28%, ${N.sodio}66, transparent 70%)` }} aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-12">
          <ol className="space-y-3 text-white">
            {[
              ["23:00", "Valeria K abre la pista"],
              ["01:00", "DJ Mateo Ríos"],
              ["03:30", "Kairo y Valeria K, juntos"],
            ].map(([h, q]) => (
              <li key={h} className="flex items-baseline gap-5">
                <span className="w-24 shrink-0 font-[family-name:var(--font-gambetta-cursiva)] text-[34px] italic leading-none" style={{ color: N.sodio }}>
                  {h}
                </span>
                <span className="text-[19px]">{q}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Entrada() {
  const [abierta, setAbierta] = useState(false);
  const [cantidad, setCantidad] = useState(2);
  const [lista, setLista] = useState(false);
  const precio = 35;

  return (
    <section id="entrada" className="flex min-h-svh items-center justify-center px-6 py-24" style={{ background: N.hondo }}>
      <LayoutGroup>
        {!abierta && (
          <motion.button
            layoutId="entrada"
            onClick={() => setAbierta(true)}
            className="w-full max-w-sm rounded-[32px] p-7 text-left text-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white"
            style={{ background: N.tarjeta }}
            whileHover={{ y: -4 }}
          >
            <motion.span layoutId="entrada-tipo" className="block text-[17px]" style={{ color: N.neblina }}>
              General
            </motion.span>
            <motion.span layoutId="entrada-precio" className="mt-1 block font-[family-name:var(--font-gambetta)] text-[88px] leading-none">
              S/ {precio}
            </motion.span>
            <span className="mt-6 block h-1.5 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full w-[70%] rounded-full" style={{ background: N.sodio }} />
            </span>
            <span className="mt-3 flex justify-between text-[15px]" style={{ color: N.neblina }}>
              <span>Quedan 18 de 60</span>
              <span className="font-semibold" style={{ color: N.sodio }}>
                Elegir
              </span>
            </span>
          </motion.button>
        )}

        <AnimatePresence>
          {abierta && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAbierta(false)} />
              <motion.div
                layoutId="entrada"
                role="dialog"
                aria-modal="true"
                aria-label="Comprar Entradas General"
                className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-[32px] p-7 text-white"
                style={{ background: N.tarjeta }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <motion.span layoutId="entrada-tipo" className="block text-[17px]" style={{ color: N.neblina }}>
                      General
                    </motion.span>
                    <motion.span layoutId="entrada-precio" className="mt-1 block font-[family-name:var(--font-gambetta)] text-[56px] leading-none">
                      S/ {precio * cantidad}
                    </motion.span>
                  </div>
                  <button aria-label="Cerrar" onClick={() => setAbierta(false)} className="grid size-11 place-items-center rounded-full bg-white/10">
                    <X className="size-4" aria-hidden />
                  </button>
                </div>

                {lista ? (
                  <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-[20px]" role="status">
                    Listo. Tu Pase llegó a WhatsApp.
                  </motion.p>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }}>
                    <div className="mt-8 flex items-center gap-5">
                      <button aria-label="Una Entrada menos" onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="grid size-12 place-items-center rounded-full border border-white/25">
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span className="w-8 text-center font-[family-name:var(--font-gambetta)] text-[36px] tabular-nums" aria-live="polite">
                        {cantidad}
                      </span>
                      <button aria-label="Una Entrada más" onClick={() => setCantidad(Math.min(10, cantidad + 1))} className="grid size-12 place-items-center rounded-full border border-white/25">
                        <Plus className="size-4" aria-hidden />
                      </button>
                      <span className="text-[16px]" style={{ color: N.neblina }}>
                        personas
                      </span>
                    </div>
                    <button onClick={() => setLista(true)} className="mt-8 flex min-h-14 w-full items-center justify-center rounded-full text-[17px] font-semibold" style={{ background: N.sodio, color: N.hondo }}>
                      Pagar S/ {precio * cantidad} con Yape
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  );
}

export function Nocturno() {
  return (
    <>
      <Movimiento />
      <Hero />
      <Foto />
      <Entrada />
    </>
  );
}

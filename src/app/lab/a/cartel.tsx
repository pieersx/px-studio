"use client";

import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

// Dirección A · Flyer vivo: un cartel chicha impreso tinta por tinta.
// El desfase de las tintas sigue al dedo; al tocar una palabra, se estira.

const T = { negro: "#000000", fucsia: "#FF2E93", amarillo: "#FFE600", verde: "#19E07A", naranja: "#FF6A13", blanco: "#FFFFFF" };

function useDesfase<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const frame = useRef(0);
  const mover = (x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const dx = ((x - r.left) / r.width - 0.5) * 12;
      const dy = ((y - r.top) / r.height - 0.5) * 12;
      el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
    });
  };
  return { ref, onPointerMove: (e: React.PointerEvent) => mover(e.clientX, e.clientY) };
}

function Palabra({ texto, tinta, sombra, className = "", delay }: { texto: string; tinta: string; sombra: string; className?: string; delay: number }) {
  return (
    <motion.span
      whileTap={{ scaleY: 1.14, scaleX: 0.94 }}
      transition={{ type: "spring", stiffness: 500, damping: 14 }}
      className={`tinta imprimir block origin-bottom cursor-grab select-none ${className}`}
      data-texto={texto}
      style={{ color: tinta, "--sombra": sombra, animationDelay: `${delay}ms` } as React.CSSProperties}
    >
      {texto}
    </motion.span>
  );
}

export function Cartel() {
  const { ref, onPointerMove } = useDesfase<HTMLDivElement>();

  return (
    <section ref={ref} onPointerMove={onPointerMove} className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-16 text-center" style={{ background: T.negro }}>
      {/* Franja superior: primera tinta */}
      <p className="franja imprimir mb-4 rounded-full px-5 py-2 text-[15px] font-semibold" style={{ background: T.amarillo, color: T.negro, animationDelay: "0ms" }}>
        Este sábado 19 de diciembre
      </p>

      <h1 className="font-[family-name:var(--font-tanker)] leading-[0.82] tracking-[-0.01em]">
        <Palabra texto="NOCHE" tinta={T.fucsia} sombra={T.verde} delay={180} className="text-[clamp(6rem,38vw,17rem)]" />
        <Palabra texto="NEÓN" tinta={T.amarillo} sombra={T.fucsia} delay={320} className="-mt-[0.16em] pt-[0.16em] text-[clamp(7rem,46vw,21rem)]" />
      </h1>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {[
          ["DJ Mateo Ríos", T.verde],
          ["Guaracha", T.naranja],
          ["Reggaetón", T.fucsia],
        ].map(([t, c], i) => (
          <span key={t} className="franja imprimir rounded-full px-4 py-1.5 text-[15px] font-semibold" style={{ background: c, color: T.negro, animationDelay: `${480 + i * 90}ms` }}>
            {t}
          </span>
        ))}
      </div>

      <p className="imprimir mt-6 font-[family-name:var(--font-tanker)] text-[clamp(2.4rem,11vw,5rem)] leading-none" style={{ color: T.naranja, animationDelay: "760ms" }}>
        ÓRBITA BARRANCO
      </p>

      <motion.a
        href="#entrada"
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: -12 }}
        transition={{ delay: 1.05, type: "spring", stiffness: 260, damping: 12 }}
        whileTap={{ scale: 0.9 }}
        className="absolute right-4 bottom-8 grid size-28 place-items-center rounded-full text-center font-[family-name:var(--font-tanker)] leading-[0.9] sm:right-10 sm:size-36"
        style={{ background: T.verde, color: T.negro }}
        aria-label="Desde S/35: comprar Entrada"
      >
        <span className="text-[17px] sm:text-[20px]">DESDE</span>
        <span className="-mt-3 text-[40px] sm:text-[52px]">S/35</span>
      </motion.a>

      <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[13px] text-white/60">Toca las letras</p>
    </section>
  );
}

export function EntradaA() {
  const tilt = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<"lista" | "rota">("lista");
  const [qr, setQr] = useState("");

  function inclinar(e: React.PointerEvent) {
    const el = tilt.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height - 0.5) * -14).toFixed(1)}deg`);
    el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 18).toFixed(1)}deg`);
  }

  async function comprar() {
    setQr(await QRCode.toDataURL("ORBITA-LAB-A", { margin: 1, width: 280, color: { dark: "#000000", light: "#FFFFFF" } }));
    setEstado("rota");
  }

  return (
    <section id="entrada" className="flex min-h-svh flex-col items-center justify-center gap-8 px-5 py-20" style={{ background: T.negro }}>
      <h2 className="font-[family-name:var(--font-tanker)] text-[56px] leading-none" style={{ color: T.blanco }}>
        TU ENTRADA
      </h2>

      <div
        ref={tilt}
        onPointerMove={inclinar}
        onPointerLeave={() => {
          tilt.current?.style.setProperty("--rx", "0deg");
          tilt.current?.style.setProperty("--ry", "0deg");
        }}
        className="w-full max-w-[340px] [perspective:900px]"
      >
        <div className="relative transition-transform duration-200 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]">
          {/* Cuerpo de la Entrada */}
          <div className="boleto relative rounded-t-[22px] p-6" style={{ background: T.fucsia, color: T.negro }}>
            <AnimatePresence mode="wait">
              {estado === "lista" ? (
                <motion.div key="lista" exit={{ opacity: 0 }}>
                  <p className="text-[15px] font-semibold">General</p>
                  <p className="font-[family-name:var(--font-tanker)] text-[96px] leading-[0.85]">S/35</p>
                  <p className="mt-3 inline-block rounded-full px-3 py-1 text-[14px] font-semibold" style={{ background: T.negro, color: T.amarillo }}>
                    Quedan 18
                  </p>
                </motion.div>
              ) : (
                <motion.div key="rota" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }} className="text-center" role="status">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {qr && <img src={qr} alt="Código QR de tu Pase" className="mx-auto size-40 rounded-xl" />}
                  <p className="mt-3 text-[17px] font-semibold">Listo. Muéstralo en puerta.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Talón: se desprende al comprar */}
          <AnimatePresence>
            {estado === "lista" && (
              <motion.div
                key="talon"
                exit={{ y: 260, rotate: 14, opacity: 0, transition: { duration: 0.7, ease: [0.5, 0, 0.75, 0] } }}
                className="perforado relative rounded-b-[22px] p-4"
                style={{ background: T.amarillo, color: T.negro }}
              >
                <button onClick={comprar} className="flex min-h-14 w-full items-center justify-center rounded-full text-[17px] font-semibold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: T.negro, color: T.amarillo }}>
                  Comprar con Yape
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {estado === "rota" && (
        <button onClick={() => setEstado("lista")} className="min-h-12 rounded-full border border-white/30 px-5 text-[15px] text-white">
          Ver de nuevo
        </button>
      )}
    </section>
  );
}

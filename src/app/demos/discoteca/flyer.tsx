"use client";

import { useRef } from "react";
import type { Noche } from "./data";

// Flyer de cartel chicha hecho en código (decisión 49): se imprime tinta por tinta,
// la segunda tinta sigue al dedo y el cartel se inclina como papel en la mano.

function tamano(palabra: string) {
  // Tanker es condensada: cada letra ocupa ~0.56em. La palabra llena el ancho sin salirse.
  return `${Math.min(46, 84 / (palabra.length * 0.56))}cqi`;
}

export function Flyer({ noche, desde }: { noche: Noche; desde: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const t = noche.tinta;

  function mover(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const x = (clientX - r.left) / r.width - 0.5;
      const y = (clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--dx", `${(x * 0.16).toFixed(3)}em`);
      el.style.setProperty("--dy", `${(y * 0.16).toFixed(3)}em`);
      el.style.setProperty("--rx", `${(y * -10).toFixed(1)}deg`);
      el.style.setProperty("--ry", `${(x * 12).toFixed(1)}deg`);
    });
  }

  function soltar() {
    const el = ref.current;
    if (!el) return;
    ["--dx", "--dy", "--rx", "--ry"].forEach((p) => el.style.removeProperty(p));
  }

  return (
    <div ref={ref} onPointerMove={mover} onPointerLeave={soltar} className="[perspective:1100px]">
      <article
        aria-label={`Flyer de ${noche.titulo.join(" ")}, ${noche.fecha}`}
        className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] transition-transform duration-300 ease-out [container-type:inline-size] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
      >
        <div className="trama absolute inset-0 opacity-25" style={{ "--punto": t.titulo } as React.CSSProperties} aria-hidden />

        {/* Primera tinta: la banda con la fecha */}
        <div className="imprimir relative flex items-center justify-between px-[5cqi] py-[2.6cqi] font-display text-[7cqi] leading-none text-black" style={{ background: t.banda, animationDelay: "0ms" }}>
          <span>ÓRBITA</span>
          <span>{noche.chip.toUpperCase()} DIC</span>
        </div>

        {/* Segunda tinta: el titular */}
        <h3 className="relative mt-[5cqi] text-center font-display leading-[0.8]" aria-hidden>
          {noche.titulo.map((p, i) => (
            <span
              key={p}
              data-texto={p}
              className="tinta imprimir block pt-[0.12em]"
              style={{ color: t.titulo, "--sombra": t.sombra, fontSize: tamano(p), animationDelay: `${140 + i * 120}ms` } as React.CSSProperties}
            >
              {p}
            </span>
          ))}
        </h3>

        <p className="imprimir relative mt-[3cqi] text-center text-[4.2cqi] font-semibold text-white" style={{ animationDelay: "420ms" }}>
          {noche.genero}
        </p>

        {/* Tercera tinta: el line-up en franjas */}
        <ul className="relative mt-[4cqi] flex flex-col items-center gap-[1.8cqi]">
          {noche.lineup.map((l, i) => (
            <li key={l.quien} className="imprimir -rotate-2 px-[3.5cqi] py-[1.2cqi] text-center font-display text-[6.4cqi] leading-none text-black odd:rotate-1" style={{ background: t.chips[i % 2], animationDelay: `${520 + i * 90}ms` }}>
              {l.quien.toUpperCase()}
            </li>
          ))}
        </ul>

        <div className="imprimir absolute inset-x-[5cqi] bottom-[4cqi] flex items-end justify-between font-display text-white" style={{ animationDelay: "720ms" }}>
          <span className="text-[6cqi] leading-[0.9]">
            BARRANCO
            <br />
            <span style={{ color: t.banda }}>DESDE LAS {noche.hora.toUpperCase().replace(" P. M.", " PM")}</span>
          </span>
          <span className="grid size-[24cqi] -rotate-12 place-items-center rounded-full text-center leading-[0.85] text-black" style={{ background: t.chips[0] }}>
            <span className="text-[4.6cqi]">
              DESDE
              <br />
              <span className="text-[9cqi]">S/{desde}</span>
            </span>
          </span>
        </div>
      </article>
    </div>
  );
}

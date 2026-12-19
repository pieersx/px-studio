"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Noche } from "./data";
import { LogoOrbita } from "./logo";

// Flyer con foto a sangre (decisión 58): la foto viene teñida con el color de la noche
// y el texto va en una sola columna, así ninguna línea pisa a otra.

function tamano(palabra: string) {
  // Tanker es condensada (~0.56em por letra): la palabra más larga llena el ancho sin salirse.
  return `${Math.min(30, 86 / (palabra.length * 0.56))}cqi`;
}

export function Flyer({ noche, desde, prioridad = false }: { noche: Noche; desde: number; prioridad?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const t = noche.tinta;
  const larga = noche.titulo.reduce((a, p) => (p.length > a.length ? p : a), "");
  const [dia, num] = noche.chip.split(" ");

  // El flyer se inclina como papel en la mano, solo con mouse.
  function mover(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const rx = (((clientY - r.top) / r.height - 0.5) * -8).toFixed(1);
      const ry = (((clientX - r.left) / r.width - 0.5) * 10).toFixed(1);
      el.style.setProperty("--tilt", `rotateX(${rx}deg) rotateY(${ry}deg)`);
    });
  }

  return (
    <div
      ref={ref}
      onPointerMove={mover}
      onPointerLeave={() => ref.current?.style.removeProperty("--tilt")}
      className="[perspective:1200px]"
    >
      <article
        aria-label={`Flyer de ${noche.titulo.join(" ")}, ${noche.fecha}`}
        className="relative isolate aspect-[4/5] overflow-hidden rounded-[10px] bg-black shadow-[0_50px_100px_-40px_rgba(0,0,0,0.95)] transition-transform duration-300 ease-out [container-type:inline-size] [transform:var(--tilt,none)]"
      >
        <Image
          src={noche.foto}
          alt=""
          fill
          sizes="(min-width: 1024px) 560px, 92vw"
          quality={75}
          preload={prioridad}
          fetchPriority={prioridad ? "high" : "auto"}
          className="-z-30 object-cover"
        />
        {/* La foto ya viene teñida con el color de la noche; el degradado hace legible el texto */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.88) 72%, #000 100%)",
          }}
          aria-hidden
        />
        <span className="destello pointer-events-none absolute inset-0" aria-hidden />

        <div className="flex h-full flex-col px-[6cqi] pt-[5cqi] pb-[5.5cqi] text-white">
          <div className="flex items-start justify-between" style={{ "--logo-acento": t.banda } as React.CSSProperties}>
            <LogoOrbita className="origin-top-left scale-[0.82]" />
            <span className="text-right font-display leading-[0.85]">
              <span className="block text-[6cqi]">{dia.toUpperCase()}</span>
              <span className="block text-[13cqi]" style={{ color: t.banda }}>
                {num}
              </span>
            </span>
          </div>

          <div className="mt-auto">
            <p className="text-[3.8cqi] font-semibold" style={{ color: t.banda }}>
              {noche.lineup[0].rol}
            </p>
            <h3 className="mt-[4.5cqi] font-display leading-[0.98]" style={{ fontSize: tamano(larga) }} aria-hidden>
              {noche.titulo.map((p) => (
                <span key={p} className="block">
                  {p}
                </span>
              ))}
            </h3>
            <ul className="mt-[3cqi] space-y-[0.6cqi]">
              {noche.lineup.map((l) => (
                <li key={l.quien} className="font-display text-[6.2cqi] leading-[1]">
                  {l.quien.toUpperCase()}
                </li>
              ))}
            </ul>
            <div
              className="mt-[4cqi] flex items-end justify-between gap-[3cqi] border-t pt-[3cqi]"
              style={{ borderColor: "rgba(255,255,255,0.25)" }}
            >
              <span className="text-[3.6cqi] leading-snug text-white/85">
                {noche.fecha}
                <br />
                Desde las {noche.hora}, Barranco
              </span>
              <span
                className="shrink-0 rounded-[6px] px-[2.6cqi] py-[1.4cqi] font-display text-[6cqi] leading-none text-black"
                style={{ background: t.banda }}
              >
                DESDE S/{desde}
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

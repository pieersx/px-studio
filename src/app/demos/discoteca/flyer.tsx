"use client";

import Image from "next/image";
import { useRef } from "react";
import { textoSobre, type Noche } from "./data";
import { LogoOrbita } from "./logo";

// Flyer como los que publica una discoteca (decisión 138): la foto y el nombre del Evento vienen en el arte
// (scripts/orbita-flyers.mjs); la fecha, el lineup y el precio se escriben aquí desde los datos.

const SOMBRA = { textShadow: "0 0.08em 0.5em rgba(0,0,0,0.75)" };

function Fecha({ noche, className }: { noche: Noche; className: string }) {
  const [dia, num] = noche.chip.split(" ");
  return (
    <span className={`text-right font-display leading-[0.85] text-white ${className}`} style={SOMBRA}>
      <span className="block text-[0.46em]">{dia.toUpperCase()}</span>
      <span className="block">{num}</span>
    </span>
  );
}

/** El Flyer en chico, para la cartelera y la Vista del dueño: solo el arte y la fecha. */
export function FlyerChico({ noche, sizes }: { noche: Noche; sizes: string }) {
  return (
    <span className="relative block aspect-[4/5] overflow-hidden bg-black [container-type:inline-size]">
      <Image src={noche.foto} alt="" fill sizes={sizes} className="object-cover" />
      <Fecha noche={noche} className="absolute top-[5cqi] right-[6cqi] text-[17cqi]" />
      <span className="absolute inset-x-[6cqi] bottom-[6cqi] font-display text-[8.4cqi] leading-[1.02] text-balance text-white">
        {noche.lineup[0].quien.toUpperCase()}
      </span>
    </span>
  );
}

export function Flyer({ noche, desde, prioridad = false }: { noche: Noche; desde: number; prioridad?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const t = noche.tinta;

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
        <span className="destello pointer-events-none absolute inset-0" aria-hidden />

        <div className="flex h-full flex-col px-[6cqi] pt-[5cqi] pb-[5cqi] text-white">
          <div className="flex items-start justify-between" style={{ "--logo-acento": t.banda, ...SOMBRA } as React.CSSProperties}>
            <LogoOrbita className="origin-top-left scale-[0.82]" />
            <Fecha noche={noche} className="text-[14cqi]" />
          </div>

          <div className="mt-auto">
            <p
              className="inline-block rounded-full px-[2.6cqi] py-[0.7cqi] text-[3.3cqi] leading-tight font-semibold"
              style={{ background: t.titulo, color: textoSobre(t.titulo) }}
            >
              {noche.lineup[0].rol}
            </p>
            <ul className="mt-[1.6cqi]">
              {noche.lineup.map((l, i) => (
                <li key={l.quien} className={`font-display leading-[1.06] ${i ? "text-[5cqi] text-white/85" : "text-[7.4cqi]"}`}>
                  {l.quien.toUpperCase()}
                </li>
              ))}
            </ul>
            <div className="mt-[2.2cqi] flex items-center justify-between gap-[3cqi]">
              <span className="text-[3.6cqi] leading-snug text-white/85">Desde las {noche.hora}, Barranco</span>
              <span
                className="shrink-0 rounded-[6px] px-[2.6cqi] py-[1.2cqi] font-display text-[5.6cqi] leading-none text-black"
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

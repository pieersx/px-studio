"use client";

import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { C, pen, titulo, type Item } from "./data";

// Ficha de producto de la carta. La forma cambia según el lugar que ocupa el plato:
// - grande: la foto manda y el texto va debajo.
// - chico: en celular va de a dos por fila; en PC, la foto al costado del texto.
// - franja: ocupa todo el ancho, con la foto a sangre en una mitad.
export type Forma = "grande" | "chico" | "franja";

const caja: Record<Forma, string> = {
  grande: "rounded-3xl",
  chico: "rounded-2xl md:grid md:grid-cols-2",
  franja: "md:grid md:min-h-[560px] md:grid-cols-2",
};
const foto: Record<Forma, string> = {
  grande: "aspect-square md:aspect-auto md:min-h-[420px] md:flex-1",
  chico: "aspect-square md:aspect-auto md:min-h-[260px]",
  franja: "aspect-[5/4] md:aspect-auto",
};
const anchoFoto: Record<Forma, string> = {
  grande: "(min-width: 768px) 56vw, 100vw",
  chico: "(min-width: 768px) 22vw, 50vw",
  franja: "(min-width: 768px) 50vw, 100vw",
};
const texto: Record<Forma, string> = {
  grande: "gap-x-8 p-5 pb-6 md:flex-row md:items-end md:p-8",
  chico: "flex-1 p-3.5 md:justify-end md:p-6",
  franja: "justify-center px-5 pt-8 pb-10 md:px-[max(2.5rem,7vw)] md:py-16",
};
const nombre: Record<Forma, string> = {
  grande: "mt-1 text-[clamp(2.2rem,4vw,3.6rem)] leading-[0.95]",
  chico: "text-[21px] leading-[1.05] md:text-[30px]",
  franja: "mt-2 text-[clamp(2.9rem,5vw,5.4rem)] leading-[0.92]",
};
const compra: Record<Forma, string> = {
  grande: "mt-5 flex items-center justify-between gap-5 md:mt-0 md:flex-col md:items-end md:gap-3",
  chico: "mt-auto flex flex-col gap-2.5 pt-3 md:mt-0 md:pt-5",
  franja: "mt-6 flex items-center gap-6",
};

export function Plato({
  m,
  q,
  forma,
  claro = false,
  className = "",
  onCambiar,
}: {
  m: Item;
  q: number;
  forma: Forma;
  /** La promo: fondo ají y foto a la derecha en PC. */
  claro?: boolean;
  className?: string;
  onCambiar: (d: 1 | -1, desde: HTMLElement) => void;
}) {
  const chico = forma === "chico";
  const boton = claro ? { background: C.tostado, color: C.masa } : { background: C.aji, color: C.tostado };

  return (
    <article
      className={`flex flex-col overflow-hidden ${caja[forma]} ${className}`}
      style={{ background: claro ? C.aji : forma === "franja" ? C.tostado : C.caoba, color: claro ? C.tostado : C.masa }}
    >
      <div className={`relative overflow-hidden ${foto[forma]} ${claro ? "md:order-2" : ""}`}>
        <Image src={m.img} alt={m.alt} fill sizes={anchoFoto[forma]} className="object-cover" />
      </div>
      <div className={`flex flex-col ${texto[forma]}`}>
        <div className={forma === "grande" ? "md:flex-1" : ""}>
          {m.tag && (
            <p className="text-[17px] font-semibold md:text-[19px]" style={{ color: claro ? C.tostado : C.aji }}>
              {m.tag}
            </p>
          )}
          <h3 className={`${titulo} ${nombre[forma]}`}>{m.name}</h3>
          <p
            className={`mt-2.5 leading-snug ${chico ? "text-[15px] md:text-[16px]" : "max-w-[34ch] text-[17px] md:text-[18px]"}`}
            style={{ color: claro ? C.tostado : C.arena }}
          >
            {m.desc}
          </p>
        </div>
        <div className={compra[forma]}>
          <p className={`${titulo} leading-none tabular-nums ${chico ? "text-[22px] md:text-[28px]" : "text-[32px] md:text-[40px]"}`}>
            {pen(m.price)}
          </p>
          {q === 0 ? (
            <button
              onClick={(e) => onCambiar(1, e.currentTarget)}
              aria-label={`Agregar ${m.name}`}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[17px] font-semibold transition-transform active:scale-95 ${chico ? "w-full md:w-auto md:self-start" : ""}`}
              style={boton}
            >
              <Plus className="size-5" aria-hidden /> Agregar
            </button>
          ) : (
            <div className={`flex items-center justify-between rounded-full ${chico ? "w-full md:w-36" : "w-36"}`} style={boton}>
              <button
                aria-label={`Quitar un ${m.name}`}
                onClick={(e) => onCambiar(-1, e.currentTarget)}
                className="grid size-12 place-items-center rounded-full"
              >
                <Minus className="size-5" aria-hidden />
              </button>
              <span className="text-[18px] font-semibold tabular-nums" aria-live="polite">
                {q}
              </span>
              <button
                aria-label={`Agregar otro ${m.name}`}
                onClick={(e) => onCambiar(1, e.currentTarget)}
                className="grid size-12 place-items-center rounded-full"
              >
                <Plus className="size-5" aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

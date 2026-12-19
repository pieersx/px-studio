"use client";

import { motion } from "motion/react";
import { C, noches, textoSobre, type Noche } from "./data";

const ease = [0.16, 1, 0.3, 1] as const;

/** Los chips para elegir el Evento (con su día): los mismos en la portada y en la Vista del dueño. */
export function ChipsDeEvento({ elegida, onElegir }: { elegida: Noche; onElegir: (n: Noche) => void }) {
  return (
    <div
      className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/50 p-1"
      role="group"
      aria-label="Elige la noche"
    >
      {noches.map((n) => (
        <button
          key={n.id}
          type="button"
          aria-pressed={n.id === elegida.id}
          onClick={() => onElegir(n)}
          className="relative min-h-11 shrink-0 rounded-full px-4 text-[15px] font-semibold transition-colors"
          style={{ color: n.id === elegida.id ? textoSobre(n.tinta.titulo) : C.fg }}
        >
          {n.id === elegida.id && (
            <motion.span
              layoutId="noche-activa"
              className="absolute inset-0 -z-0 rounded-full"
              style={{ background: n.tinta.titulo }}
              transition={{ duration: 0.4, ease }}
            />
          )}
          <span className="relative">{n.chip}</span>
        </button>
      ))}
    </div>
  );
}

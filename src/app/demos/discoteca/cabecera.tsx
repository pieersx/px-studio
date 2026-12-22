"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { LogoOrbita } from "./logo";

export const SECCIONES = [
  { href: "#eventos", nombre: "Eventos" },
  { href: "#boxes", nombre: "Boxes" },
  { href: "#local", nombre: "Cómo llegar" },
];

// Cabecera del local (decisión 142): siempre a la vista, debajo de la barra de la Demo. Es transparente sobre el Flyer y
// se vuelve negra al bajar. En celular la compra ya está fija abajo, así que aquí solo va el menú.
export function Cabecera({ onComprar, onMenu }: { onComprar: () => void; onMenu: () => void }) {
  const tope = useRef<HTMLSpanElement>(null);
  const [bajo, setBajo] = useState(false);
  useEffect(() => {
    const vista = new IntersectionObserver(([v]) => setBajo(!v.isIntersecting));
    vista.observe(tope.current!);
    return () => vista.disconnect();
  }, []);

  return (
    <>
      <span ref={tope} className="absolute top-0 h-2 w-px" aria-hidden />
      <header
        className={`sticky top-12 z-30 border-b transition-colors duration-300 ${bajo ? "border-white/10 bg-black" : "border-transparent"}`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-6 px-5 lg:h-20 lg:px-10">
          <a href="#inicio" aria-label="Órbita, volver al inicio" className="inline-flex min-h-11 items-center">
            <LogoOrbita />
          </a>
          <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
            {SECCIONES.map((s) => (
              <a
                key={s.href}
                href={s.href}
                className="inline-flex min-h-11 items-center rounded-full px-5 text-[16px] font-semibold transition-colors hover:bg-white/10"
              >
                {s.nombre}
              </a>
            ))}
            <button
              type="button"
              onClick={onComprar}
              className="ml-3 min-h-11 rounded-full bg-[var(--acento)] px-6 text-[16px] font-semibold text-[var(--acento-fg)]"
            >
              Comprar Entrada
            </button>
          </nav>
          <button
            type="button"
            onClick={onMenu}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-[15px] font-semibold lg:hidden"
          >
            <Menu className="size-4" aria-hidden /> Menú
          </button>
        </div>
      </header>
    </>
  );
}

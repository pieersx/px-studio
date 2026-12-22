"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { niveles, plano, textoSobre, type Box, type Noche, type Zona } from "./data";
import { etiquetaDeBox, type EstadoBox } from "./plano";
import { crearEscena, type EscenaDelPlano } from "./plano-escena";

// El Plano en 3D (decisión 141). El lienzo solo se mira y se gira: lo que se toca son botones de verdad encima de cada Box,
// así también funciona con teclado y lector de pantalla.

const MIN_ARRASTRE = 6; // px: menos que eso es un toque, no un giro

export default function Plano3D({
  noche,
  estados,
  elegido,
  zona,
  tocable,
  onElegir,
  onListo,
  onFalla,
}: {
  noche: Noche;
  estados: Record<string, EstadoBox>;
  elegido: string | null;
  zona: "todo" | Zona;
  tocable: (estado: EstadoBox) => boolean;
  onElegir: (b: Box) => void;
  onListo: () => void;
  onFalla: () => void;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const escena = useRef<EscenaDelPlano | null>(null);
  const etiquetas = useRef(new Map<string, HTMLButtonElement>());
  const arrastre = useRef<{ x: number; inicio: number; movido: boolean } | null>(null);

  const alDia = useEffectEvent((e: EscenaDelPlano) => {
    e.noche(noche);
    e.poner(estados, elegido);
    e.ver(plano.find((b) => b.id === elegido) ?? zona);
  });
  const listo = useEffectEvent(onListo);
  const falla = useEffectEvent(onFalla);

  useEffect(() => {
    const el = caja.current!;
    let e: EscenaDelPlano;
    try {
      e = crearEscena(lienzo.current!, {
        fuente: getComputedStyle(el).getPropertyValue("--font-display-demo") || "sans-serif",
        alPintar: (id, x, y) => {
          const b = etiquetas.current.get(id);
          if (b) b.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        },
        // En pruebas automáticas se pinta sin tarjeta gráfica: ahí la lentitud no dice nada.
        alIrLento: () => !navigator.webdriver && falla(),
      });
    } catch {
      falla();
      return;
    }
    escena.current = e;
    alDia(e);
    const tamano = new ResizeObserver(() => e.medir(el.clientWidth, el.clientHeight));
    tamano.observe(el);
    // Fuera de la pantalla no se pinta: cuida la batería.
    const vista = new IntersectionObserver(([v]) => e.andar(v.isIntersecting));
    vista.observe(el);
    const perdido = () => falla();
    const c = lienzo.current!;
    c.addEventListener("webglcontextlost", perdido);
    listo();
    return () => {
      c.removeEventListener("webglcontextlost", perdido);
      tamano.disconnect();
      vista.disconnect();
      e.cerrar();
      escena.current = null;
    };
  }, []);

  useEffect(() => escena.current?.noche(noche), [noche]);
  useEffect(() => escena.current?.poner(estados, elegido), [estados, elegido]);
  useEffect(() => escena.current?.ver(plano.find((b) => b.id === elegido) ?? zona), [zona, elegido]);

  const elegirSiSePuede = (b: Box) => tocable(estados[b.id] ?? "libre") && onElegir(b);
  const cerca = zona !== "todo" || !!elegido;

  return (
    <div
      ref={caja}
      role="group"
      aria-label="Plano de Órbita con los 12 Boxes"
      className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        arrastre.current = { x: e.clientX, inicio: e.clientX, movido: false };
      }}
      onPointerMove={(e) => {
        const a = arrastre.current;
        if (!a || !e.buttons) return;
        if (Math.abs(e.clientX - a.inicio) > MIN_ARRASTRE && !a.movido) {
          a.movido = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (a.movido) escena.current?.girar((a.x - e.clientX) * 0.006);
        a.x = e.clientX;
      }}
      onClick={(e) => {
        if (arrastre.current?.movido || (e.target as HTMLElement).closest("button")) return;
        const r = e.currentTarget.getBoundingClientRect();
        const b = escena.current?.boxEn(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
        if (b) elegirSiSePuede(b);
      }}
    >
      <canvas ref={lienzo} className="block size-full" aria-hidden />
      {plano.map((b) => {
        const estado = estados[b.id] ?? "libre";
        const activo = elegido === b.id;
        const puede = tocable(estado);
        const color = activo
          ? "var(--acento)"
          : estado === "libre"
            ? niveles[b.nivel].color
            : estado === "apartado"
              ? "#21D4FD"
              : "#1d1b22";
        return (
          <button
            key={b.id}
            ref={(el) => {
              if (el) etiquetas.current.set(b.id, el);
              else etiquetas.current.delete(b.id);
            }}
            type="button"
            // De lejos las etiquetas son chicas para no taparse, igual que en el Plano dibujado (decisión 111).
            data-fuera-44px={cerca ? undefined : ""}
            aria-label={etiquetaDeBox(b, estado)}
            aria-pressed={activo}
            aria-disabled={!puede}
            tabIndex={puede ? 0 : -1}
            onClick={() => !arrastre.current?.movido && elegirSiSePuede(b)}
            className={`absolute top-0 left-0 grid place-items-center rounded-full font-display leading-none shadow-[0_2px_10px_rgba(0,0,0,0.6)] transition-[width,height,font-size] duration-300 ${cerca ? "size-11 text-[20px]" : "size-7 text-[14px] lg:size-9 lg:text-[17px]"} ${activo ? "outline-3 outline-white" : "focus-visible:outline-4 focus-visible:outline-white"}`}
            style={{
              background: color,
              color: activo
                ? "var(--acento-fg)"
                : estado === "ocupado"
                  ? "#b5b5b5"
                  : textoSobre(estado === "libre" ? niveles[b.nivel].color : "#21D4FD"),
            }}
          >
            {b.id}
          </button>
        );
      })}
    </div>
  );
}

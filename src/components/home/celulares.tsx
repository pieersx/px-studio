"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Demo } from "@/lib/catalog";
import { puede3D } from "@/lib/puede-3d";
import { Celular } from "./celular";
import type { Pantallas } from "./celulares-escena";
import type { Aviso, Orden } from "./celulares-worker";

// El worker pide las capturas desde su propia dirección: van con la dirección completa.
const completas = (p: Pantallas): Pantallas => ({
  usuario: new URL(p.usuario, location.origin).href,
  dueno: new URL(p.dueno, location.origin).href,
});

// Los dos celulares de la portada: en uno compra el Usuario final y en el otro le llega el aviso al dueño (decisión 124).
// Primero se pintan como imagen; el 3D se arma en un worker cuando la página ya está quieta y los reemplaza en el mismo sitio.
export function Celulares({ demo }: { demo: Demo }) {
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const escena = useRef<Worker | null>(null);
  const x = useRef<number | null>(null);
  const [en3D, setEn3D] = useState(false);

  const ordenar = (o: Orden, traspaso: Transferable[] = []) => escena.current?.postMessage(o, traspaso);
  const pantallas = useEffectEvent(() => completas(demo.pantallas));

  useEffect(() => {
    if (!puede3D() || !("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
    const el = caja.current!;
    // El lienzo se crea aquí: solo se puede entregar una vez a un worker y React podría repetir este efecto.
    const lienzo = document.createElement("canvas");
    lienzo.className = "size-full";
    const tamano = new ResizeObserver(() => ordenar({ tipo: "medir", ancho: el.clientWidth, alto: el.clientHeight }));
    // Fuera de la pantalla no se pinta: cuida la batería.
    const vista = new IntersectionObserver(([v]) => ordenar({ tipo: "andar", si: v.isIntersecting }));
    const cerrar = () => {
      tamano.disconnect();
      vista.disconnect();
      escena.current?.terminate();
      escena.current = null;
      lienzo.remove();
    };
    const rendirse = (motivo: string) => {
      console.info(`Portada sin 3D: ${motivo}`);
      cerrar();
      setEn3D(false);
    };

    function abrir() {
      const w = new Worker(new URL("./celulares-worker.ts", import.meta.url), { type: "module" });
      escena.current = w;
      w.onerror = (e) => rendirse(e.message);
      w.onmessage = ({ data }: MessageEvent<Aviso>) => {
        if (data !== "lista") return rendirse(data.motivo);
        tamano.observe(el);
        vista.observe(el);
        setEn3D(true);
      };
      marco.current!.append(lienzo);
      const canvas = lienzo.transferControlToOffscreen();
      const medidas = { ancho: el.clientWidth, alto: el.clientHeight, densidad: devicePixelRatio };
      ordenar({ tipo: "abrir", canvas, ...medidas, pantallas: pantallas() }, [canvas]);
    }
    let espera = 0;
    const conCalma = "requestIdleCallback" in window;
    const alCalmarse = () => {
      espera = conCalma ? requestIdleCallback(abrir, { timeout: 3000 }) : window.setTimeout(abrir, 600);
    };
    if (document.readyState === "complete") alCalmarse();
    else window.addEventListener("load", alCalmarse, { once: true });

    // Los celulares siguen al mouse por toda la portada.
    const mirar = (ev: PointerEvent) => {
      if (ev.pointerType === "mouse")
        ordenar({ tipo: "mirar", x: (ev.clientX / innerWidth) * 2 - 1, y: (ev.clientY / innerHeight) * 2 - 1 });
    };
    window.addEventListener("pointermove", mirar, { passive: true });
    return () => {
      window.removeEventListener("load", alCalmarse);
      window.removeEventListener("pointermove", mirar);
      if (conCalma) cancelIdleCallback(espera);
      else clearTimeout(espera);
      cerrar();
    };
  }, []);

  useEffect(() => {
    ordenar({ tipo: "mostrar", pantallas: completas(demo.pantallas) });
  }, [demo]);

  const soltar = () => {
    if (x.current === null) return;
    x.current = null;
    ordenar({ tipo: "soltar" });
  };

  return (
    <div
      ref={caja}
      className={`celulares relative size-full touch-pan-y overflow-hidden select-none ${en3D ? "cursor-grab active:cursor-grabbing" : ""}`}
      onPointerDown={(ev) => {
        if (!en3D) return;
        x.current = ev.clientX;
        ev.currentTarget.setPointerCapture(ev.pointerId);
      }}
      onPointerMove={(ev) => {
        if (x.current === null) return;
        ordenar({ tipo: "girar", radianes: (ev.clientX - x.current) * 0.011 });
        x.current = ev.clientX;
      }}
      onPointerUp={soltar}
      onPointerCancel={soltar}
    >
      <div className={`transition-opacity duration-300 ${en3D ? "opacity-0" : ""}`}>
        <Celular src={demo.pantallas.dueno} className="absolute! top-[15%] left-[53%] w-[38%] rotate-[3deg]" />
        <Celular src={demo.pantallas.usuario} prioridad className="absolute! top-[6%] left-[6%] w-[43%] rotate-[-2.6deg]" />
      </div>
      <div
        ref={marco}
        aria-hidden
        data-testid="celulares-3d"
        className={`absolute inset-0 size-full transition-opacity duration-300 ${en3D ? "" : "opacity-0"}`}
      />

      {/* La venta que le cae al dueño */}
      <AnimatePresence mode="wait">
        <motion.div
          key={demo.slug}
          initial={{ opacity: 0, y: -28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 1.15, type: "spring", stiffness: 320, damping: 24 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="pointer-events-none absolute top-[24%] right-[2%] flex w-[min(300px,62%)] items-center gap-3 rounded-[20px] bg-white p-3 text-left text-ink shadow-[0_18px_44px_-10px_rgba(0,0,0,0.55)] md:p-3.5"
        >
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-[10px] text-[20px] font-bold"
            style={{ background: demo.color.fondo, color: demo.color.tinta }}
          >
            {demo.nombre[0]}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-[15px] font-semibold">{demo.aviso.titulo}</span>
            <span className="mt-0.5 block text-[14px] text-ink-2">{demo.aviso.detalle}</span>
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

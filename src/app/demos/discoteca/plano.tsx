"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { niveles, plano, zonas, type Box, type Zona } from "./data";

// Plano isométrico en SVG (decisión 50): se ve como un lugar, no como un diagrama.
// Zoom por zona, Boxes con volumen y estado en vivo.

export type EstadoBox = "libre" | "apartado" | "ocupado";

// Un Box libre lleva el color de su nivel (niveles en data.ts); los demás estados, el suyo, en el Box y en la leyenda.
const ESTADOS_CON_COLOR = {
  apartado: { color: "#21D4FD", leyenda: "Alguien está pagando" },
  ocupado: { color: "#2E2E2E", leyenda: "Separado" },
} satisfies Record<Exclude<EstadoBox, "libre">, { color: string; leyenda: string }>;

const TOQUE_MIN = 44; // px de pantalla: área de toque mínima en celular (calidad-visual.md)
const HX = 32; // media diagonal horizontal de una celda
const HY = 16; // media diagonal vertical

type P = [number, number];
const iso = (gx: number, gy: number, z = 0): P => [(gx - gy) * HX, (gx + gy) * HY - z];
const pts = (ps: P[]) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function caras(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  return {
    techo: pts([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)]),
    izquierda: pts([iso(x0, y1, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x0, y1, z0)]),
    derecha: pts([iso(x1, y0, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x1, y0, z0)]),
  };
}

function Losa({
  x0,
  x1,
  y0,
  y1,
  z = 0,
  color,
  lado = "#1c1c1c",
}: {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z?: number;
  color: string;
  lado?: string;
}) {
  const c = caras(x0, x1, y0, y1, 0, z);
  return (
    <g>
      {z > 0 && <polygon points={c.izquierda} fill={lado} />}
      {z > 0 && <polygon points={c.derecha} fill={lado} opacity={0.7} />}
      <polygon points={c.techo} fill={color} />
    </g>
  );
}

function Rotulo({ gx, gy, z = 0, children, color = "#8a8a8a" }: { gx: number; gy: number; z?: number; children: string; color?: string }) {
  const [x, y] = iso(gx, gy, z);
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={color}
      fontSize={18}
      fontFamily="var(--font-display-demo)"
      letterSpacing="0.02em"
      aria-hidden
    >
      {children}
    </text>
  );
}

const ELEVACION: Record<Zona, number> = { pista: 0, mezzanine: 22, terraza: 0 };

// Encuadres por zona: rectángulos de la rejilla que el zoom muestra completos.
const ENCUADRE: Record<"todo" | Zona, [number, number, number, number]> = {
  todo: [0.6, 12.2, 0, 12.4],
  pista: [1, 9.2, 1.6, 8.8],
  mezzanine: [9, 12, 1.2, 9.2],
  terraza: [1.2, 8.8, 9, 12.2],
};

function viewBox(z: "todo" | Zona) {
  const [x0, x1, y0, y1] = ENCUADRE[z];
  const esquinas = [iso(x0, y0, 40), iso(x1, y0, 40), iso(x1, y1, 0), iso(x0, y1, 0)];
  const xs = esquinas.map((p) => p[0]);
  const ys = esquinas.map((p) => p[1]);
  const pad = z === "todo" ? 16 : 28;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  return `${minX.toFixed(0)} ${minY.toFixed(0)} ${(Math.max(...xs) - minX + pad).toFixed(0)} ${(Math.max(...ys) - minY + pad).toFixed(0)}`;
}

// `ladoToque` es el lado, en unidades del dibujo, de un área de toque invisible de 44 px de pantalla (0 = sin ella).
// `fueraDe44` saca al Box del revisor de 44 px (`e2e/botones.spec.ts`): solo en «Todo el local», donde los Boxes miden
// ~36 × 24 px y se tocan entre sí, así que agrandarlos haría que uno tape al vecino (decisión 111).
function BoxIso({
  box,
  estado,
  elegido,
  ladoToque,
  fueraDe44,
  onElegir,
}: {
  box: Box;
  estado: EstadoBox;
  elegido: boolean;
  ladoToque: number;
  fueraDe44: boolean;
  onElegir: (b: Box) => void;
}) {
  const n = niveles[box.nivel];
  const base = ELEVACION[box.zona];
  const alto = elegido ? 22 : 14;
  const w = box.nivel === "black" ? 0.85 : 0.65;
  const c = caras(box.gx - w, box.gx + w, box.gy - 0.55, box.gy + 0.55, base, base + alto);
  const ocupado = estado === "ocupado";
  const libre = estado === "libre";
  // El Box elegido lleva el color del Evento (decisión 67), salvo que alguien lo separe mientras tanto.
  const color = ocupado ? ESTADOS_CON_COLOR.ocupado.color : elegido ? "var(--acento)" : libre ? n.color : ESTADOS_CON_COLOR[estado].color;
  const [lx, ly] = iso(box.gx, box.gy, base + alto);
  const etiqueta = `Box ${box.id}, ${n.nombre}, hasta ${n.personas} personas, S/ ${n.precio}, ${libre ? "libre" : ESTADOS_CON_COLOR[estado].leyenda.toLowerCase()}`;
  // Centro del dibujo del Box (a media altura), para centrar ahí el área de toque.
  const [cx, cy] = iso(box.gx, box.gy, base + alto / 2);

  return (
    <g
      data-fuera-44px={fueraDe44 ? "" : undefined}
      role="button"
      tabIndex={libre ? 0 : -1}
      aria-label={etiqueta}
      aria-disabled={!libre}
      aria-pressed={elegido}
      className={`box-plano ${estado === "apartado" ? "apartado" : ""}`}
      onClick={() => libre && onElegir(box)}
      onKeyDown={(e) => {
        if (libre && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onElegir(box);
        }
      }}
      style={{ transition: "transform 0.3s" }}
    >
      {ladoToque > 0 && (
        <rect x={cx - ladoToque / 2} y={cy - ladoToque / 2} width={ladoToque} height={ladoToque} fill="transparent" aria-hidden />
      )}
      {elegido && <polygon points={c.techo} style={{ fill: color }} opacity={0.5} filter="url(#halo)" />}
      <polygon points={c.izquierda} style={{ fill: color }} />
      <polygon points={c.izquierda} fill="#000" opacity={0.45} />
      <polygon points={c.derecha} style={{ fill: color }} />
      <polygon points={c.derecha} fill="#000" opacity={0.65} />
      <polygon className="borde" points={c.techo} strokeWidth={3} style={{ fill: color, stroke: elegido ? "#FFFFFF" : undefined }} />
      <text
        x={lx}
        y={ly + 6}
        textAnchor="middle"
        fontSize={19}
        fontFamily="var(--font-display-demo)"
        style={{ fill: elegido ? "var(--acento-fg)" : ocupado ? "#777" : "#000" }}
        aria-hidden
      >
        {box.id}
      </text>
    </g>
  );
}

export function Plano({
  estados,
  elegido,
  zona,
  onZona,
  onElegir,
}: {
  estados: Record<string, EstadoBox>;
  elegido: string | null;
  zona: "todo" | Zona;
  onZona: (z: "todo" | Zona) => void;
  onElegir: (b: Box) => void;
}) {
  const ordenados = [...plano].sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
  // Lado del área de toque en unidades del dibujo, calculado con el zoom al que va la zona (no el de la animación en curso).
  // Se guarda entero (hacia arriba, para no quedar bajo 44 px) para que solo se vuelva a pintar cuando cambia de verdad.
  const vistaCompleta = zona === "todo";
  const svgRef = useRef<SVGSVGElement>(null);
  const [ladoToque, setLadoToque] = useState(0);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || vistaCompleta) return setLadoToque(0);
    const medir = () => {
      const [, , w, h] = viewBox(zona).split(" ").map(Number);
      const caja = svg.getBoundingClientRect();
      // El navegador encaja el dibujo con `preserveAspectRatio` por defecto (meet): manda el lado más justo.
      const pxPorUnidad = Math.min(caja.width / w, caja.height / h);
      setLadoToque(pxPorUnidad > 0 ? Math.ceil(TOQUE_MIN / pxPorUnidad) : 0);
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(svg);
    return () => observador.disconnect();
  }, [zona, vistaCompleta]);
  const baldosas: P[] = [];
  for (let x = 3.6; x < 6.4; x += 0.7) for (let y = 2.4; y < 7.9; y += 0.7) baldosas.push([x, y]);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Acercar una zona del Plano">
        {([{ id: "todo", nombre: "Todo el local" }, ...zonas] as { id: "todo" | Zona; nombre: string }[]).map((z) => (
          <button
            key={z.id}
            type="button"
            aria-pressed={zona === z.id}
            onClick={() => onZona(z.id)}
            className="min-h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold transition-colors aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black"
            style={{ borderColor: "#3a3a3a" }}
          >
            {z.nombre}
          </button>
        ))}
      </div>
      {/* Siempre hay una línea de ayuda, para que el Plano no salte al cambiar de zona. En «Todo el local» los Boxes son chicos (decisión 111). */}
      <p className="mt-2 text-[13px] text-white/70">
        {vistaCompleta ? "Acerca una zona para elegir tu Box con precisión" : "Toca un Box libre para ver su paquete"}
      </p>

      <motion.svg
        ref={svgRef}
        className="mt-4 block aspect-[16/10] w-full touch-manipulation"
        initial={false}
        animate={{ viewBox: viewBox(zona) }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        role="group"
        aria-label="Plano de Órbita con los 12 Boxes"
      >
        <defs>
          <filter id="halo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        {/* Terraza, pista y cabina */}
        <Losa x0={1.2} x1={8.8} y0={9.2} y1={12} color="#0d1f16" />
        {[
          [2, 9.6],
          [8.2, 9.6],
          [2, 11.6],
          [8.2, 11.6],
          [5, 11.7],
        ].map(([x, y]) => {
          const [cx, cy] = iso(x, y, 6);
          return <ellipse key={`${x}-${y}`} cx={cx} cy={cy} rx={14} ry={8} fill="#19E07A" opacity={0.5} aria-hidden />;
        })}
        <Losa x0={1} x1={9} y0={1.8} y1={8.6} color="#141414" />
        {baldosas.map(([x, y], i) => (
          <polygon
            key={i}
            className="baldosa"
            style={{ animationDelay: `${(i * 37) % 2400}ms` }}
            points={pts([iso(x, y), iso(x + 0.6, y), iso(x + 0.6, y + 0.6), iso(x, y + 0.6)])}
            fill={i % 3 === 0 ? "#FF2E93" : i % 3 === 1 ? "#21D4FD" : "#FFE600"}
            aria-hidden
          />
        ))}
        <Losa x0={3.4} x1={6.6} y0={0.2} y1={1.5} z={12} color="#262626" lado="#101010" />
        <Rotulo gx={5} gy={0.85} z={12} color="#FFE600">
          CABINA
        </Rotulo>
        <Rotulo gx={5} gy={5.2} color="#ffffff">
          PISTA
        </Rotulo>

        {/* Mezzanine VIP elevado */}
        <Losa x0={9.4} x1={11.7} y0={1.4} y1={9} z={22} color="#1f1a08" lado="#0c0a03" />
        <Rotulo gx={11.2} gy={9.6} z={22} color={niveles.gold.color}>
          MEZZANINE VIP
        </Rotulo>

        {/* Barra */}
        <Losa x0={3.8} x1={6.2} y0={8.7} y1={9.1} z={14} color="#FF6A13" lado="#7a3309" />
        <Rotulo gx={5} gy={8.3} z={14} color="#FF6A13">
          BARRA
        </Rotulo>
        <Rotulo gx={5} gy={12.6} color="#19E07A">
          TERRAZA
        </Rotulo>

        {ordenados.map((b) => (
          <BoxIso
            key={b.id}
            box={b}
            estado={estados[b.id] ?? "libre"}
            elegido={elegido === b.id}
            ladoToque={ladoToque}
            fueraDe44={vistaCompleta}
            onElegir={onElegir}
          />
        ))}
      </motion.svg>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-white/80">
        {Object.values(niveles).map((n) => (
          <li key={n.nombre} className="flex items-center gap-2">
            <span className="size-3 rounded-[3px]" style={{ background: n.color }} aria-hidden />
            {n.nombre}, S/{n.precio}
          </li>
        ))}
        {Object.values(ESTADOS_CON_COLOR).map((e) => (
          <li key={e.leyenda} className="flex items-center gap-2">
            <span className="size-3 rounded-[3px]" style={{ background: e.color }} aria-hidden />
            {e.leyenda}
          </li>
        ))}
      </ul>
    </div>
  );
}

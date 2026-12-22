"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { DoorOpen, RotateCcw } from "lucide-react";
import { useLive } from "@/components/demos/live";
import {
  C,
  KEY,
  KEY_USADOS,
  NOCHE_INICIAL,
  niveles,
  nombreDelEvento,
  noches,
  plano,
  textoSobre,
  tiposDeEntrada,
  type Box,
  type Noche,
  type PaseUsado,
  type Venta,
  type Encuadre,
} from "../data";
import { ChipsDeEvento } from "../chips";
import { FlyerChico } from "../flyer";
import { resumenDelEvento, restoPorCobrar, ventaSimulada } from "../cuentas";
import { Plano, type EstadoBox } from "../plano";
import "./cifra.css";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE")}`;

/** La primera venta simulada llega a los 10 s de abrir un Evento; las siguientes, cada 8–15 s. */
const PRIMERA_VENTA_MS = 10_000;
const siguienteVenta = () => 8_000 + Math.random() * 7_000;

/**
 * Ventas de ejemplo que llegan solas al Evento abierto (decisión 113). Viven solo en esta pantalla:
 * no se guardan, así que la portada y las otras pestañas no las ven y se borran al recargar.
 */
function useVentasSimuladas(noche: Noche, web: Venta[]) {
  const [simuladas, setSimuladas] = useState<Venta[]>([]);
  useEffect(() => {
    let espera: ReturnType<typeof setTimeout>;
    const programar = (ms: number) => {
      espera = setTimeout(() => {
        setSimuladas((s) => {
          const venta = ventaSimulada(noche, [...web, ...s]);
          return venta ? [...s, venta] : s;
        });
        programar(siguienteVenta());
      }, ms);
    };
    programar(PRIMERA_VENTA_MS);
    return () => clearTimeout(espera);
  }, [noche, web]);
  return { simuladas, borrar: () => setSimuladas([]) };
}

const soloSeparados = (e: EstadoBox) => e === "ocupado";

/** Cuánto vendió cada Evento, con su Flyer: al tocar uno se abren sus ventas (decisión 143). */
function VentasPorFlyer({ enVivo, elegida, onElegir }: { enVivo: Venta[]; elegida: Noche; onElegir: (n: Noche) => void }) {
  return (
    <section className="mt-6" aria-label="Ventas por flyer">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {noches.map((n) => {
          const r = resumenDelEvento(n, enVivo);
          const vendidas = r.entradas.reduce((a, e) => a + e.vendidas, 0);
          const cupo = r.entradas.reduce((a, e) => a + e.cupo, 0);
          const lleno = Math.round((vendidas / cupo) * 100);
          const activa = n.id === elegida.id;
          return (
            <li key={n.id}>
              <button
                type="button"
                aria-pressed={activa}
                aria-label={`Ventas de ${nombreDelEvento(n)}: ${soles(r.ingresos)}, ${lleno}% de las Entradas vendidas`}
                onClick={() => onElegir(n)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[16px] border-2 text-left transition-colors focus-visible:outline-4 focus-visible:outline-white sm:flex-row"
                style={{ background: C.card, borderColor: activa ? n.tinta.titulo : C.line }}
              >
                <span className="block w-full shrink-0 sm:w-[42%]">
                  <FlyerChico noche={n} sizes="(min-width: 1024px) 140px, 46vw" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-end p-3 lg:p-4">
                  <span className="text-[14px] leading-snug" style={{ color: C.mute }}>
                    {nombreDelEvento(n)}
                  </span>
                  <span className="mt-1 font-display text-[30px] leading-none tabular-nums">{soles(r.ingresos)}</span>
                  <span className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: C.line }}>
                    <span className="block h-full rounded-full" style={{ width: `${lleno}%`, background: n.tinta.titulo }} />
                  </span>
                  <span className="mt-1.5 text-[13px]" style={{ color: C.mute }}>
                    {lleno}% vendido
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** El mismo Plano de la portada, pero aquí se tocan los Boxes separados: quién viene y cuánto falta cobrarle. */
function BoxesDeLaNoche({ noche, ventas, ocupados }: { noche: Noche; ventas: Venta[]; ocupados: Set<string> }) {
  const [zona, setZona] = useState<Encuadre>("todo");
  // El Box abierto es de una noche: al cambiar de Evento se suelta, sin volver a montar el Plano (y su 3D).
  const [abierto, setAbierto] = useState<{ noche: string; box: Box } | null>(null);
  const box = abierto?.noche === noche.id ? abierto.box : null;
  const [estados, setEstados] = useState<{ clave: string; valor: Record<string, EstadoBox> }>({ clave: "-", valor: {} });
  // El Plano recibe el mismo objeto mientras no cambie ningún Box, para no volver a pintar la escena con cada venta.
  const clave = [...ocupados].sort().join();
  if (clave !== estados.clave) {
    setEstados({ clave, valor: Object.fromEntries(plano.map((b) => [b.id, ocupados.has(b.id) ? "ocupado" : "libre"])) });
  }
  const venta = box && ventas.find((v) => v.box === box.id);
  const libres = plano.filter((b) => !ocupados.has(b.id));
  const porVender = libres.reduce((a, b) => a + niveles[b.nivel].precio, 0);

  return (
    <section
      className="mt-8 overflow-hidden rounded-[28px] border p-5 lg:p-6"
      style={{ borderColor: C.line, background: "#000" }}
      aria-label="Boxes de la noche"
    >
      <h2 className="font-display text-[30px] leading-none uppercase">Tu local esa noche</h2>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Plano
          noche={noche}
          estados={estados.valor}
          elegido={venta ? box.id : null}
          zona={zona}
          onZona={(z) => {
            setZona(z);
            setAbierto(null);
          }}
          onElegir={(b) => {
            setZona(b.zona);
            setAbierto({ noche: noche.id, box: b });
          }}
          tocable={soloSeparados}
          ayuda="Toca un Box separado para ver quién viene"
        />
        <div className="rounded-[18px] p-5 lg:self-start" style={{ background: C.card }} aria-live="polite">
          {venta ? (
            <>
              <h3 className="font-display text-[36px] leading-none">BOX {box.id}</h3>
              <p className="mt-2 text-[17px] font-semibold">{venta.cliente}</p>
              <p className="text-[15px]" style={{ color: C.mute }}>
                {niveles[box.nivel].nombre}, hasta {venta.cantidad} personas
              </p>
              <dl className="mt-4 divide-y divide-white/10 text-[16px]">
                {[
                  [`Adelanto por ${venta.metodo}`, soles(venta.total)],
                  ["Cobrar en el local", soles(restoPorCobrar(venta))],
                  ["Ingreso", venta.usada ? `Entró a las ${venta.usada}` : "Aún no llega"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5">
                    <dt style={{ color: C.mute }}>{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <h3 className="font-display text-[30px] leading-none">
                {libres.length === 0 ? "TODO SEPARADO" : `${libres.length} ${libres.length === 1 ? "BOX LIBRE" : "BOXES LIBRES"}`}
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed" style={{ color: C.mute }}>
                {libres.length === 0
                  ? "No queda ningún Box para esta noche."
                  : `Si los vendes todos, son ${soles(porVender)} más entre adelantos y pagos en el local.`}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

// La Vista del dueño muestra un Evento a la vez, elegido con sus chips; por defecto, el inicial.
export function DuenoDiscoteca() {
  const { items: live, clear } = useLive<Venta>(KEY);
  const { items: pasesUsados, clear: borrarUsados } = useLive<PaseUsado>(KEY_USADOS);
  const [noche, setNoche] = useState(() => noches.find((n) => n.id === NOCHE_INICIAL)!);
  const { simuladas, borrar } = useVentasSimuladas(noche, live);
  const reiniciar = () => {
    clear();
    borrarUsados();
    borrar();
  };
  const enVivo = [...live, ...simuladas];
  const { ventas, ventasWeb, ingresos, resto, entradas, boxes, ocupados, personas } = resumenDelEvento(
    noche,
    enVivo,
    Object.fromEntries(pasesUsados.map((u) => [u.id, u.hora])),
  );

  const porTipo = entradas.map((e) => ({ label: `Entradas ${tiposDeEntrada[e.tipo].nombre}`, v: e.vendidas, max: e.cupo }));
  const entradasVendidas = porTipo.reduce((a, x) => a + x.v, 0);
  const cupoEntradas = porTipo.reduce((a, x) => a + x.max, 0);
  const boxTotal = boxes.reduce((a, b) => a + b.total, 0);
  const boxVend = boxes.reduce((a, b) => a + b.vendidos, 0);

  const barras = [...porTipo, ...boxes.map((b) => ({ label: `Box ${niveles[b.nivel].nombre}`, v: b.vendidos, max: b.total }))];

  return (
    <div
      className="acento min-h-screen font-[family-name:var(--font-general)]"
      style={
        {
          background: C.bg,
          color: C.fg,
          "--acento": noche.tinta.titulo,
          "--acento-fg": textoSobre(noche.tinta.titulo),
        } as CSSProperties
      }
    >
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] uppercase">Ventas en vivo</h1>
            <p className="mt-2 text-[16px]" style={{ color: C.mute }}>
              {nombreDelEvento(noche)}, {noche.fecha.toLowerCase()}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/demos/discoteca/puerta"
              className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]"
              style={{ borderColor: C.line }}
            >
              <DoorOpen className="size-4" aria-hidden /> Modo puerta
            </Link>
            <button
              onClick={reiniciar}
              className="flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px]"
              style={{ borderColor: C.line }}
            >
              <RotateCcw className="size-4" aria-hidden /> Reiniciar demo
            </button>
          </div>
        </div>

        <div className="mt-6">
          <ChipsDeEvento elegida={noche} onElegir={setNoche} />
        </div>

        <VentasPorFlyer enVivo={enVivo} elegida={noche} onElegir={setNoche} />

        {/* Primero la plata: Ingresos va en el color del Evento y más grande que lo demás. */}
        <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Ingresos", soles(ingresos)],
            ["Resto por cobrar en el local", soles(resto)],
            ["Entradas vendidas", `${entradasVendidas}/${cupoEntradas}`],
            ["Boxes separados", `${boxVend}/${boxTotal}`],
            ["Ventas web hoy", String(ventasWeb)],
            ["Personas que entraron", `${personas.entraron}/${personas.conPase}`],
          ].map(([k, v], i) => (
            <div
              key={k}
              className={`rounded-[18px] border p-5 ${i < 2 ? "col-span-2" : ""}`}
              style={
                i === 0
                  ? { borderColor: "var(--acento)", background: "var(--acento)", color: "var(--acento-fg)" }
                  : { borderColor: C.line, background: C.card }
              }
            >
              <dt className="text-[14px]" style={{ color: i === 0 ? "inherit" : C.mute }}>
                {k}
              </dt>
              <dd
                className={`cifra-caja mt-1 font-display leading-none tabular-nums ${i < 2 ? "text-[56px] lg:text-[72px]" : "text-[40px]"}`}
              >
                <span className="cifra" style={{ "--n": v.length } as CSSProperties}>
                  {v}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        {live.length === 0 && (
          <p className="mt-6 rounded-3xl p-5 text-[15px] font-semibold" style={{ background: C.lime, color: C.bg }}>
            Compra una entrada o un box en la vista del cliente (otra pestaña) y verás la venta y los cupos moverse aquí al instante.
          </p>
        )}

        <BoxesDeLaNoche noche={noche} ventas={ventas} ocupados={ocupados} />

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-[28px] border p-6" style={{ borderColor: C.line, background: C.card }} aria-label="Cupos">
            <h2 className="font-display text-[30px] leading-none uppercase">Cupos</h2>
            <ul className="mt-5 space-y-5">
              {barras.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between text-[14px]">
                    <span>{b.label}</span>
                    <span className="tabular-nums" style={{ color: C.mute }}>
                      {b.v}/{b.max}
                    </span>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full" style={{ background: C.line }}>
                    <div
                      className="h-full rounded-full transition-[width] duration-700 ease-out"
                      style={{ background: b.v >= b.max ? C.pink : C.lime, width: `${Math.min(100, (b.v / b.max) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[28px] border p-6" style={{ borderColor: C.line, background: C.card }} aria-label="Últimas ventas">
            <h2 className="font-display text-[30px] leading-none uppercase">Últimas ventas</h2>
            <ul className="mt-4 divide-y" style={{ borderColor: C.line }}>
              <AnimatePresence initial={false}>
                {ventas.map((v) => (
                  <motion.li
                    key={v.id}
                    layout
                    initial={{ opacity: 0, x: -20, backgroundColor: "#D7FF3A33" }}
                    animate={{ opacity: 1, x: 0, backgroundColor: "#00000000" }}
                    transition={{ duration: 1 }}
                    className="flex items-center justify-between gap-3 border-white/10 px-2 py-3"
                  >
                    <span>
                      <span className="block text-[15px] font-semibold">
                        {v.detalle}
                        {v.tipo === "entrada" ? ` × ${v.cantidad}` : ""}
                      </span>
                      <span className="text-[13px]" style={{ color: C.mute }}>
                        {v.hora} · {v.cliente} · {v.metodo}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      {v.live && (
                        <span className="rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: C.lime, color: C.bg }}>
                          Web
                        </span>
                      )}
                      {v.simulada && (
                        <span
                          className="rounded-full border px-2 py-0.5 text-[12px] font-semibold"
                          style={{ borderColor: C.line, color: C.mute }}
                        >
                          Ejemplo
                        </span>
                      )}
                      <span className="font-display text-[24px] tabular-nums">{soles(v.total)}</span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

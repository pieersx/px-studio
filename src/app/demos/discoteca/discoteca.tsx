"use client";

import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { C, KEY, NOCHE_INICIAL, OCUPADOS_INICIALES, niveles, noches, plano, type Box, type Noche, type Venta, type Zona } from "./data";
import { Flyer } from "./flyer";
import { Plano, type EstadoBox } from "./plano";

const ease = [0.16, 1, 0.3, 1] as const;
const tema: Tema = { bg: C.card, fg: C.fg, accent: C.amarillo, accentFg: C.bg, muted: C.mute, line: C.line };

type Tipo = "general" | "vip";
type Pedido = { tipo: "entrada"; noche: Noche; clase: Tipo; cantidad: number } | { tipo: "box"; noche: Noche; box: Box };
type Pase = { venta: Venta; qr: string; noche: Noche };

// ---------- Hoja inferior accesible ----------

function Hoja({ abierta, titulo, onCerrar, children }: { abierta: boolean; titulo: string; onCerrar: () => void; children: React.ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierta) return;
    const previo = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button, [tabindex='0']")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      previo?.focus?.();
    };
  }, [abierta, onCerrar]);

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCerrar} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.45, ease }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88svh] max-w-lg overflow-y-auto rounded-t-[22px] border-t p-6 pb-8"
            style={{ background: C.card, borderColor: C.line }}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id={id} className="font-display text-[34px] leading-none">
                {titulo}
              </h2>
              <button type="button" aria-label="Cerrar" onClick={onCerrar} className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------- Cupo en vivo ----------

function Cupo({ nombre, libres, total, color, hasta }: { nombre: string; libres: number; total: number; color: string; hasta: string }) {
  const agotado = libres <= 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[16px] font-semibold">Entrada {nombre}</span>
        <span className="font-display text-[30px] leading-none tabular-nums" style={{ color: agotado ? C.mute : color }}>
          {agotado ? "AGOTADA" : `QUEDAN ${libres}`}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: C.line }} role="progressbar" aria-label={`Entradas ${nombre} vendidas`} aria-valuenow={total - libres} aria-valuemin={0} aria-valuemax={total}>
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${((total - Math.max(0, libres)) / total) * 100}%`, background: color }} />
      </div>
      <p className="mt-1.5 text-[14px]" style={{ color: C.mute }}>
        {agotado ? "Se acabaron en la web." : `Quedan ${libres} de ${total}. ${hasta}`}
      </p>
    </div>
  );
}

// ---------- Entrada con talón que se desprende al pagar ----------

function PaseDialog({ pase, onCerrar }: { pase: Pase | null; onCerrar: () => void }) {
  const [roto, setRoto] = useState(false);
  useEffect(() => {
    if (!pase) return;
    const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setRoto(true), reducir ? 0 : 900);
    return () => {
      clearTimeout(t);
      setRoto(false);
    };
  }, [pase]);

  const t = pase?.noche.tinta;
  return (
    <Hoja abierta={!!pase} titulo="Tu pase" onCerrar={onCerrar}>
      {pase && t && (
        <div className="mt-6 [perspective:900px]">
          <motion.div initial={{ rotateX: 28, y: 40, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} transition={{ duration: 0.7, ease }}>
            <div className="boleto relative rounded-t-[16px] p-6 text-black" style={{ background: t.titulo }}>
              <p className="text-[15px] font-semibold">{pase.noche.fecha}</p>
              <p className="mt-1 font-display text-[54px] leading-[0.85]">{pase.noche.titulo.join(" ")}</p>
              <p className="mt-2 text-[16px] font-semibold">
                {pase.venta.tipo === "box" ? `${pase.venta.detalle}, hasta ${pase.venta.cantidad} personas` : `${pase.venta.cantidad} Entrada${pase.venta.cantidad > 1 ? "s" : ""} ${pase.venta.detalle}`}
              </p>
              <AnimatePresence>
                {roto && (
                  <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease }} className="mt-5 flex items-center gap-4" role="status">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pase.qr} alt={`Código QR del pase ${pase.venta.id}`} className="size-36 rounded-[10px] bg-white p-1.5" />
                    <div>
                      <p className="font-mono text-[15px] font-semibold">ORB-{pase.venta.id}</p>
                      <p className="mt-1 text-[15px] leading-snug">Muéstralo en la puerta. También te llegó a WhatsApp.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <AnimatePresence>
              {!roto && (
                <motion.div
                  key="talon"
                  exit={{ y: 220, rotate: 16, opacity: 0, transition: { duration: 0.75, ease: [0.5, 0, 0.75, 0] } }}
                  className="talon relative rounded-b-[16px] px-6 py-5 text-center font-display text-[26px] text-black"
                  style={{ background: t.banda }}
                >
                  PAGADO CON {pase.venta.metodo.toUpperCase()}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <p className="mt-4 text-[13px]" style={{ color: C.mute }}>
            Pago de prueba: en la demo no se cobra nada.
          </p>
        </div>
      )}
    </Hoja>
  );
}

// ---------- Página ----------

export function Discoteca() {
  const ventas = useLive<Venta>(KEY);
  const [nocheId, setNocheId] = useState(NOCHE_INICIAL);
  const noche = noches.find((n) => n.id === nocheId)!;
  const [hojaEntrada, setHojaEntrada] = useState(false);
  const [clase, setClase] = useState<Tipo>("general");
  const [cantidad, setCantidad] = useState(2);
  const [zona, setZona] = useState<"todo" | Zona>("todo");
  const [boxElegido, setBoxElegido] = useState<Box | null>(null);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [pase, setPase] = useState<Pase | null>(null);
  const [simulados, setSimulados] = useState<Record<string, EstadoBox>>({});

  const vendidasLive = (n: Noche, c: Tipo) =>
    ventas.items.filter((v) => v.tipo === "entrada" && (v.noche ?? NOCHE_INICIAL) === n.id && v.detalle === (c === "vip" ? "VIP" : "General")).reduce((a, v) => a + v.cantidad, 0);
  const libres = (n: Noche, c: Tipo) => n[c].cupo - n[c].vendidas - vendidasLive(n, c);

  // Estado de cada Box: separados de base (solo en la noche principal), ventas en vivo y la simulación.
  const estados: Record<string, EstadoBox> = {};
  for (const b of plano) {
    const base = noche.id === NOCHE_INICIAL && OCUPADOS_INICIALES.includes(b.id);
    const vendido = ventas.items.some((v) => v.box === b.id && (v.noche ?? NOCHE_INICIAL) === noche.id);
    estados[b.id] = base || vendido ? "ocupado" : (simulados[`${noche.id}:${b.id}`] ?? "libre");
  }

  // Ocupados en vivo: cada tanto alguien separa un Box (decisión 39).
  const estadosRef = useRef(estados);
  const elegidoRef = useRef<string | null>(null);
  useEffect(() => {
    estadosRef.current = estados;
    elegidoRef.current = boxElegido?.id ?? null;
  });
  useEffect(() => {
    // En pruebas automáticas no se simula: el Plano debe quedarse quieto.
    if (navigator.webdriver) return;
    let vivo = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const ciclo = () => {
      const libresAhora = plano.filter((b) => estadosRef.current[b.id] === "libre" && b.id !== elegidoRef.current);
      if (!vivo || libresAhora.length <= 3) return;
      const b = libresAhora[Math.floor(Math.random() * libresAhora.length)];
      const clave = `${nocheId}:${b.id}`;
      setSimulados((s) => ({ ...s, [clave]: "apartado" }));
      timers.push(setTimeout(() => setSimulados((s) => ({ ...s, [clave]: "ocupado" })), 6000));
      timers.push(setTimeout(ciclo, 22000));
    };
    timers.push(setTimeout(ciclo, 14000));
    return () => {
      vivo = false;
      timers.forEach(clearTimeout);
    };
  }, [nocheId]);

  const precioEntrada = noche[clase].precio;
  const maxCantidad = Math.max(0, Math.min(10, libres(noche, clase)));
  const cantidadReal = Math.min(cantidad, maxCantidad);

  const monto = !pedido ? 0 : pedido.tipo === "entrada" ? pedido.cantidad * pedido.noche[pedido.clase].precio : niveles[pedido.box.nivel].precio;
  const concepto = !pedido
    ? ""
    : pedido.tipo === "entrada"
      ? `${pedido.cantidad} Entrada${pedido.cantidad > 1 ? "s" : ""} ${pedido.clase === "vip" ? "VIP" : "General"}, ${pedido.noche.titulo.join(" ")}`
      : `Box ${pedido.box.id} ${niveles[pedido.box.nivel].nombre}, ${pedido.noche.titulo.join(" ")}`;

  async function aprobado(metodo: string) {
    if (!pedido) return;
    const venta: Venta = {
      id: shortId(),
      hora: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
      tipo: pedido.tipo,
      detalle: pedido.tipo === "entrada" ? (pedido.clase === "vip" ? "VIP" : "General") : `Box ${niveles[pedido.box.nivel].nombre}`,
      cantidad: pedido.tipo === "entrada" ? pedido.cantidad : niveles[pedido.box.nivel].personas,
      total: monto,
      metodo,
      cliente: "Cliente web",
      live: true,
      noche: pedido.noche.id,
      box: pedido.tipo === "box" ? pedido.box.id : undefined,
    };
    ventas.add(venta);
    const qr = await QRCode.toDataURL(`ORBITA-${venta.id}`, { margin: 1, width: 320, color: { dark: "#000000", light: "#FFFFFF" } });
    setPedido(null);
    setBoxElegido(null);
    setPase({ venta, qr, noche: pedido.noche });
  }

  function elegirBox(b: Box) {
    setZona(b.zona);
    setBoxElegido(b);
  }

  const desde = Math.min(noche.general.precio, noche.vip.precio);

  return (
    <div className="min-h-screen overflow-x-clip pb-28 font-[family-name:var(--font-general)]" style={{ background: C.bg, color: C.fg }}>
      {/* ---------- Portada: el flyer es el protagonista ---------- */}
      <section className="mx-auto grid max-w-6xl gap-8 px-5 pt-6 lg:grid-cols-[minmax(0,460px)_1fr] lg:items-center lg:gap-16 lg:pt-12" aria-labelledby="titulo-noche">
        <div>
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Elige la noche">
            {noches.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={n.id === noche.id}
                onClick={() => {
                  setNocheId(n.id);
                  setBoxElegido(null);
                }}
                className="min-h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold transition-colors"
                style={n.id === noche.id ? { background: n.tinta.banda, color: "#000", borderColor: n.tinta.banda } : { borderColor: C.line, color: C.fg }}
              >
                {n.chip}
              </button>
            ))}
          </div>

          <div className="mx-auto mt-5 w-full max-w-[460px]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={noche.id} initial={{ x: 60, opacity: 0, rotate: 3 }} animate={{ x: 0, opacity: 1, rotate: 0 }} exit={{ x: -60, opacity: 0, rotate: -3 }} transition={{ duration: 0.45, ease }}>
                <Flyer noche={noche} desde={desde} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div>
          <p className="text-[17px]" style={{ color: noche.tinta.banda }}>
            {noche.fecha}, desde las {noche.hora}
          </p>
          <h1 id="titulo-noche" className="mt-2 font-display text-[clamp(3.4rem,15vw,7.5rem)] leading-[0.85]">
            {noche.titulo.join(" ")}
          </h1>
          <ul className="mt-6 divide-y" style={{ borderColor: C.line }}>
            {noche.lineup.map((l) => (
              <li key={l.quien} className="flex items-baseline justify-between gap-4 py-3" style={{ borderColor: C.line }}>
                <span className="text-[15px]" style={{ color: C.mute }}>
                  {l.rol}
                </span>
                <span className="text-right font-display text-[24px] leading-none">{l.quien.toUpperCase()}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 space-y-6">
            <Cupo nombre="General" libres={libres(noche, "general")} total={noche.general.cupo} color={C.verde} hasta="Entras hasta la 1 a. m." />
            <Cupo nombre="VIP" libres={libres(noche, "vip")} total={noche.vip.cupo} color={C.amarillo} hasta="Con pulsera y zona elevada." />
          </div>
        </div>
      </section>

      {/* ---------- Plano de Boxes ---------- */}
      <section id="boxes" className="mx-auto mt-20 max-w-6xl scroll-mt-16 px-5" aria-labelledby="titulo-boxes">
        <h2 id="titulo-boxes" className="font-display text-[clamp(3rem,12vw,6rem)] leading-[0.85]">
          ELIGE TU BOX
        </h2>
        <p className="mt-3 text-[17px]" style={{ color: C.mute }}>
          Toca un Box con color en el Plano para ver qué incluye.
        </p>
        <div className="mt-6">
          <Plano estados={estados} elegido={boxElegido?.id ?? null} zona={zona} onZona={setZona} onElegir={elegirBox} />
        </div>
      </section>

      <footer className="mx-auto mt-20 max-w-6xl px-5 text-[13px]" style={{ color: C.mute }}>
        <DemoCredits />
      </footer>

      {/* ---------- Barra fija: comprar siempre a un toque ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur" style={{ background: "rgba(0,0,0,0.85)", borderColor: C.line }}>
        <div className="mx-auto flex max-w-lg gap-3">
          <button type="button" onClick={() => setHojaEntrada(true)} className="min-h-14 flex-1 rounded-full text-[17px] font-semibold text-black focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: C.amarillo }}>
            Comprar Entrada desde S/{desde}
          </button>
          <a href="#boxes" className="grid min-h-14 place-items-center rounded-full border px-6 text-[17px] font-semibold" style={{ borderColor: C.line }}>
            Box
          </a>
        </div>
      </div>

      {/* ---------- Hoja de compra: elegir y pagar en 2 toques ---------- */}
      <Hoja abierta={hojaEntrada} titulo={noche.titulo.join(" ")} onCerrar={() => setHojaEntrada(false)}>
        <p className="mt-1 text-[15px]" style={{ color: C.mute }}>
          {noche.fecha}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de Entrada">
          {(["general", "vip"] as Tipo[]).map((c) => {
            const quedan = libres(noche, c);
            const activo = clase === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={activo}
                disabled={quedan <= 0}
                onClick={() => setClase(c)}
                className="rounded-[12px] border-2 p-4 text-left disabled:opacity-50"
                style={{ borderColor: activo ? C.amarillo : C.line, background: activo ? "rgba(255,230,0,0.08)" : "transparent" }}
              >
                <span className="block font-display text-[26px] leading-none">{c === "vip" ? "VIP" : "GENERAL"}</span>
                <span className="mt-2 block font-display text-[34px] leading-none" style={{ color: activo ? C.amarillo : C.fg }}>
                  S/{noche[c].precio}
                </span>
                <span className="mt-1 block text-[14px]" style={{ color: C.mute }}>
                  {quedan <= 0 ? "Agotada" : `Quedan ${quedan}`}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex items-center gap-4">
          <button type="button" aria-label="Una Entrada menos" onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="grid size-12 place-items-center rounded-full border" style={{ borderColor: C.line }}>
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="w-10 text-center font-display text-[36px] tabular-nums" aria-live="polite">
            {cantidadReal}
          </span>
          <button type="button" aria-label="Una Entrada más" onClick={() => setCantidad(Math.min(maxCantidad, cantidad + 1))} className="grid size-12 place-items-center rounded-full border" style={{ borderColor: C.line }}>
            <Plus className="size-4" aria-hidden />
          </button>
          <span className="text-[16px]" style={{ color: C.mute }}>
            personas
          </span>
        </div>
        <button
          type="button"
          disabled={cantidadReal === 0}
          onClick={() => {
            setHojaEntrada(false);
            setPedido({ tipo: "entrada", noche, clase, cantidad: cantidadReal });
          }}
          className="mt-6 min-h-14 w-full rounded-full text-[17px] font-semibold text-black disabled:opacity-40"
          style={{ background: C.amarillo }}
        >
          {cantidadReal === 0 ? "Agotada" : `Pagar S/ ${cantidadReal * precioEntrada}`}
        </button>
      </Hoja>

      {/* ---------- Hoja del Box elegido ---------- */}
      <Hoja abierta={!!boxElegido && !pedido} titulo={boxElegido ? `BOX ${boxElegido.id}` : ""} onCerrar={() => setBoxElegido(null)}>
        {boxElegido && (
          <div>
            <p className="mt-1 text-[16px]" style={{ color: C.mute }}>
              {niveles[boxElegido.nivel].nombre}, {boxElegido.zona === "mezzanine" ? "Mezzanine VIP" : boxElegido.zona === "terraza" ? "Terraza" : "Pista"}, hasta {niveles[boxElegido.nivel].personas} personas
            </p>
            <p className="mt-4 font-display text-[56px] leading-none" style={{ color: niveles[boxElegido.nivel].color }}>
              S/{niveles[boxElegido.nivel].precio}
            </p>
            <ul className="mt-4 divide-y text-[16px]" style={{ borderColor: C.line }}>
              {niveles[boxElegido.nivel].incluye.map((x) => (
                <li key={x} className="py-2.5" style={{ borderColor: C.line }}>
                  {x}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setPedido({ tipo: "box", noche, box: boxElegido })} className="mt-6 min-h-14 w-full rounded-full text-[17px] font-semibold text-black" style={{ background: C.amarillo }}>
              Separar Box {boxElegido.id} con S/ {niveles[boxElegido.nivel].precio}
            </button>
          </div>
        )}
      </Hoja>

      <PagoSimulado open={!!pedido} monto={monto} concepto={concepto} tema={tema} onClose={() => setPedido(null)} onAprobado={aprobado} />
      <PaseDialog pase={pase} onCerrar={() => setPase(null)} />
    </div>
  );
}

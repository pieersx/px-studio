"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
import { Minus, Plus, Share2, X } from "lucide-react";
import type { Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive } from "@/components/demos/live";
import {
  C,
  KEY,
  NOCHE_INICIAL,
  TIPOS_DE_ENTRADA,
  niveles,
  noches,
  plano,
  textoSobre,
  tiposDeEntrada,
  zonas,
  type Box,
  type Noche,
  type TipoEntrada,
  type Venta,
  type Encuadre,
  type Zona,
} from "./data";
import { Cabecera, SECCIONES } from "./cabecera";
import { Cartelera } from "./cartelera";
import { ChipsDeEvento } from "./chips";
import { codigoPase, horaDeVenta, resumenDelEvento, restoPorCobrar } from "./cuentas";
import { Flyer } from "./flyer";
import { Pie } from "./pie";
import { Plano, type EstadoBox } from "./plano";

// El pago y el QR solo se descargan cuando alguien compra: la portada carga más liviana.
const PagoSimulado = dynamic(() => import("@/components/demos/pago-simulado").then((m) => m.PagoSimulado), { ssr: false });

const ease = [0.16, 1, 0.3, 1] as const;
// El acento es el color del flyer del Evento elegido (decisión 67): lo pinta todo vía --acento.
const tema: Tema = { bg: C.card, fg: C.fg, accent: "var(--acento)", accentFg: "var(--acento-fg)", muted: C.mute, line: C.line };
const ACENTO = "bg-[var(--acento)] text-[var(--acento-fg)]";

// Escala tipográfica fija (decisión 62): Tanker solo en títulos y cifras.
const T = {
  display: "font-display text-[clamp(3.25rem,7.2vw,7.5rem)] leading-[0.95] text-balance",
  h2: "font-display text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.88]",
  cifra: "font-display text-[32px] leading-none",
  cuerpo: "text-[17px] leading-relaxed",
  chico: "text-[14px] leading-snug",
};

type Pedido = { tipo: "entrada"; noche: Noche; tipoEntrada: TipoEntrada; cantidad: number } | { tipo: "box"; noche: Noche; box: Box };
type Pase = { venta: Venta; qr: string; noche: Noche; resto: number };

const consulta = "(min-width: 1024px)";
function useEscritorio() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(consulta);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(consulta).matches,
    () => false,
  );
}

const nombreZona = (z: Zona) => zonas.find((x) => x.id === z)!.nombre;

// ---------- Hoja: sube desde abajo en celular, aparece centrada en PC ----------

function Hoja({
  abierta,
  titulo,
  onCerrar,
  children,
}: {
  abierta: boolean;
  titulo: string;
  onCerrar: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const escritorio = useEscritorio();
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

  const desde = escritorio ? { opacity: 0, y: 24, scale: 0.97 } : { y: "100%" };
  const hasta = escritorio ? { opacity: 1, y: 0, scale: 1 } : { y: 0 };

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCerrar}
          />
          <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-6">
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-labelledby={id}
              initial={desde}
              animate={hasta}
              exit={desde}
              transition={{ duration: 0.4, ease }}
              className="pointer-events-auto max-h-[88svh] w-full max-w-lg overflow-y-auto rounded-t-[22px] border p-6 pb-8 lg:rounded-[22px]"
              style={{ background: C.card, borderColor: C.line, borderTopColor: "var(--acento)" }}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id={id} className="font-display text-[36px] leading-none">
                  {titulo}
                </h2>
                <button
                  type="button"
                  aria-label="Cerrar"
                  onClick={onCerrar}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------- Cupo en vivo ----------

function Cupo({ nombre, libres, total, color, nota }: { nombre: string; libres: number; total: number; color: string; nota: string }) {
  const agotado = libres <= 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[16px] font-semibold">Entrada {nombre}</span>
        <span className={`${T.cifra} tabular-nums`} style={{ color: agotado ? C.mute : color }}>
          {agotado ? "AGOTADA" : `QUEDAN ${libres}`}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={`Entradas ${nombre} vendidas`}
        aria-valuenow={total - libres}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{ width: `${((total - Math.max(0, libres)) / total) * 100}%`, background: color }}
        />
      </div>
      <p className={`mt-1.5 ${T.chico} text-white/70`}>{agotado ? "Se acabaron en la web." : `Quedan ${libres} de ${total}. ${nota}`}</p>
    </div>
  );
}

// ---------- Detalle del Box (hoja en celular, panel en PC) ----------

function DetalleBox({ box, onSeparar }: { box: Box; onSeparar: () => void }) {
  const n = niveles[box.nivel];
  return (
    <div>
      <p className={`mt-1 ${T.cuerpo} text-white/75`}>
        {n.nombre}, {nombreZona(box.zona)}, hasta {n.personas} personas
      </p>
      <p className="mt-4 font-display text-[56px] leading-none" style={{ color: n.color }}>
        S/{n.precio}
      </p>
      <p className={`mt-2 ${T.chico} text-white/75`}>
        Separas con S/ {n.adelanto} y pagas S/ {n.precio - n.adelanto} en el local.
      </p>
      <ul className={`mt-4 divide-y divide-white/10 ${T.cuerpo}`}>
        {n.incluye.map((x) => (
          <li key={x} className="py-2.5">
            {x}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSeparar}
        className={`mt-6 min-h-14 w-full rounded-full text-[17px] font-semibold transition-transform active:scale-[0.98] ${ACENTO}`}
      >
        Separar Box {box.id} con S/ {n.adelanto}
      </button>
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
          <motion.div
            initial={{ rotateX: 28, y: 40, opacity: 0 }}
            animate={{ rotateX: 0, y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="entrada-corte relative overflow-hidden rounded-t-[16px] p-6 text-white">
              <Image src={pase.noche.escena} alt="" fill sizes="512px" className="-z-20 object-cover" />
              <div className="absolute inset-0 -z-10 bg-black/55" aria-hidden />
              <p className="text-[15px] font-semibold" style={{ color: t.banda }}>
                {pase.noche.fecha}
              </p>
              <p className="mt-1 font-display text-[52px] leading-[0.86] text-balance">{pase.noche.titulo.join(" ")}</p>
              <p className="mt-2 text-[16px] font-semibold">
                {pase.venta.tipo === "box"
                  ? `${pase.venta.detalle}, hasta ${pase.venta.cantidad} personas`
                  : `${pase.venta.cantidad} Entrada${pase.venta.cantidad > 1 ? "s" : ""} ${pase.venta.detalle}`}
              </p>
              {pase.resto > 0 && (
                <p className="mt-1 text-[15px] text-white/85">
                  Adelanto pagado: S/ {pase.venta.total} · Resto en el local: S/ {pase.resto}
                </p>
              )}
              <AnimatePresence>
                {roto && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease }}
                    className="mt-5 flex items-center gap-4"
                    role="status"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pase.qr}
                      alt={`Código QR del pase ${pase.venta.id}`}
                      className="size-36 shrink-0 rounded-[10px] bg-white p-1.5"
                    />
                    <div>
                      <p className="font-mono text-[15px] font-semibold">{codigoPase(pase.venta)}</p>
                      <p className="mt-1 text-[15px] leading-snug text-white/85">Muéstralo en la puerta. También te llegó a WhatsApp.</p>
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
                  className="talon relative rounded-b-[16px] px-6 py-5 text-center font-display text-[26px]"
                  style={{ background: t.titulo, color: textoSobre(t.titulo) }}
                >
                  PAGADO CON {pase.venta.metodo.toUpperCase()}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <p className="mt-4 text-[13px] text-white/60">Pago de prueba: en la demo no se cobra nada.</p>
        </div>
      )}
    </Hoja>
  );
}

// ---------- Página ----------

export function Discoteca({ inicial = NOCHE_INICIAL }: { inicial?: string }) {
  const ventas = useLive<Venta>(KEY);
  const escritorio = useEscritorio();
  const reducir = useReducedMotion();
  const [nocheId, setNocheId] = useState(inicial);
  const noche = noches.find((n) => n.id === nocheId)!;
  const indice = noches.indexOf(noche);
  // Hacia dónde entra el flyer nuevo (1: desde la derecha) y la ola de color que sale del flyer (decisión 68).
  const [sentido, setSentido] = useState(1);
  const [ola, setOla] = useState<{ id: number; x: number; y: number; color: string } | null>(null);
  const flyerRef = useRef<HTMLDivElement>(null);
  const [hojaEntrada, setHojaEntrada] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tipoEntrada, setTipoEntrada] = useState<TipoEntrada>("general");
  const [cantidad, setCantidad] = useState(2);
  const [zona, setZona] = useState<Encuadre>("todo");
  const [boxElegido, setBoxElegido] = useState<Box | null>(null);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [pase, setPase] = useState<Pase | null>(null);
  const [simulados, setSimulados] = useState<Record<string, EstadoBox>>({});

  // Cupos y Boxes ocupados salen del mismo resumen que lee la Vista del dueño.
  const resumen = resumenDelEvento(noche, ventas.items);
  const libres = (t: TipoEntrada) => {
    const e = resumen.entradas.find((x) => x.tipo === t)!;
    return e.cupo - e.vendidas;
  };

  // Estado de cada Box: separados en las ventas (de ejemplo o en vivo) y la simulación.
  const estados: Record<string, EstadoBox> = {};
  for (const b of plano) {
    estados[b.id] = resumen.ocupados.has(b.id) ? "ocupado" : (simulados[`${noche.id}:${b.id}`] ?? "libre");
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

  const precioEntrada = noche[tipoEntrada].precio;
  const maxCantidad = Math.max(0, Math.min(10, libres(tipoEntrada)));
  const cantidadReal = Math.min(cantidad, maxCantidad);

  const monto = !pedido
    ? 0
    : pedido.tipo === "entrada"
      ? pedido.cantidad * pedido.noche[pedido.tipoEntrada].precio
      : niveles[pedido.box.nivel].adelanto;
  const concepto = !pedido
    ? ""
    : pedido.tipo === "entrada"
      ? `${pedido.cantidad} Entrada${pedido.cantidad > 1 ? "s" : ""} ${tiposDeEntrada[pedido.tipoEntrada].nombre}, ${pedido.noche.titulo.join(" ")}`
      : `Box ${pedido.box.id} ${niveles[pedido.box.nivel].nombre}, ${pedido.noche.titulo.join(" ")}`;

  async function aprobado(metodo: string) {
    if (!pedido) return;
    const venta: Venta = {
      id: shortId(),
      hora: horaDeVenta(new Date()),
      tipo: pedido.tipo,
      detalle: pedido.tipo === "entrada" ? tiposDeEntrada[pedido.tipoEntrada].nombre : `Box ${niveles[pedido.box.nivel].nombre}`,
      cantidad: pedido.tipo === "entrada" ? pedido.cantidad : niveles[pedido.box.nivel].personas,
      total: monto,
      metodo,
      cliente: "Cliente web",
      live: true,
      momento: Date.now(),
      noche: pedido.noche.id,
      box: pedido.tipo === "box" ? pedido.box.id : undefined,
    };
    ventas.add(venta);
    const QRCode = (await import("qrcode")).default;
    const qr = await QRCode.toDataURL(codigoPase(venta), { margin: 1, width: 320, color: { dark: "#000000", light: "#FFFFFF" } });
    setPedido(null);
    setBoxElegido(null);
    setPase({ venta, qr, noche: pedido.noche, resto: restoPorCobrar(venta) });
  }

  // Al cambiar de zona se suelta el Box: la vista va a la zona, no al Box anterior.
  function verZona(z: Encuadre) {
    setZona(z);
    setBoxElegido(null);
  }

  function elegirBox(b: Box) {
    setZona(b.zona);
    setBoxElegido(b);
  }

  function cambiarNoche(destino: Noche) {
    if (destino.id === nocheId) return;
    setSentido(noches.indexOf(destino) > indice ? 1 : -1);
    setNocheId(destino.id);
    setBoxElegido(null);
    // Cada Evento tiene su link: se puede compartir tal cual está en la barra (decisión 70).
    window.history.replaceState(null, "", `/demos/discoteca/${destino.slug}`);
    const r = flyerRef.current?.getBoundingClientRect();
    if (r && !reducir) setOla({ id: Date.now(), x: r.left + r.width / 2, y: r.top + r.height / 2, color: destino.tinta.titulo });
  }

  // Desde la cartelera, el Flyer tocado se ve en grande arriba, con sus Cupos.
  function verEnPortada(destino: Noche) {
    cambiarNoche(destino);
    window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
  }

  // Flechas del teclado en PC (decisión 69); no interfieren con una hoja abierta ni con un campo.
  const tecla = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (document.querySelector("[role=dialog]") || (e.target as HTMLElement).closest?.("input, textarea, [role=radiogroup]")) return;
    const destino = noches[indice + (e.key === "ArrowRight" ? 1 : -1)];
    if (destino) cambiarNoche(destino);
  });
  useEffect(() => {
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  // Deslizar el flyer con el dedo, como las historias de Instagram.
  function soltar(_: unknown, info: PanInfo) {
    const paso = info.offset.x < -60 || info.velocity.x < -500 ? 1 : info.offset.x > 60 || info.velocity.x > 500 ? -1 : 0;
    if (paso && noches[indice + paso]) cambiarNoche(noches[indice + paso]);
  }

  async function compartir() {
    const url = `${location.origin}/demos/discoteca/${noche.slug}`;
    const texto = `${noche.titulo.join(" ")}, ${noche.fecha}. Entradas desde S/${desde}`;
    if (navigator.share) await navigator.share({ title: noche.titulo.join(" "), text: texto, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, "_blank", "noopener");
  }

  const desde = Math.min(noche.general.precio, noche.vip.precio);
  const libresPorNivel = (Object.keys(niveles) as (keyof typeof niveles)[]).map((k) => ({
    k,
    n: niveles[k],
    libres: plano.filter((b) => b.nivel === k && estados[b.id] === "libre").length,
  }));

  return (
    <div
      id="inicio"
      className="acento relative isolate min-h-screen scroll-mt-12 overflow-x-clip pb-28 font-[family-name:var(--font-general)] lg:pb-0"
      style={
        {
          background: C.bg,
          color: C.fg,
          "--acento": noche.tinta.titulo,
          "--acento-fg": textoSobre(noche.tinta.titulo),
          "--logo-acento": noche.tinta.banda,
        } as React.CSSProperties
      }
    >
      {/* La ola: el color del Evento nuevo sale del flyer y cruza la página una sola vez */}
      <AnimatePresence>
        {ola && (
          <motion.span
            key={ola.id}
            aria-hidden
            className="pointer-events-none fixed z-[35] size-[300vmax] rounded-full"
            style={{
              left: ola.x,
              top: ola.y,
              x: "-50%",
              y: "-50%",
              background: `radial-gradient(circle, transparent 38%, ${ola.color} 52%, transparent 70%)`,
            }}
            initial={{ scale: 0, opacity: 0.55 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setOla(null)}
          />
        )}
      </AnimatePresence>

      {/* El fondo de la portada es el mismo flyer desenfocado (decisión 59) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[120svh] overflow-hidden lg:h-[1100px]" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.div
            key={noche.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
          >
            {/* Miniatura ya desenfocada: el navegador solo la estira, sin filtros caros */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={noche.fondo} alt="" className="size-full scale-110 object-cover opacity-80" />
          </motion.div>
        </AnimatePresence>
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 55%, #000 100%)" }}
        />
      </div>

      <Cabecera onComprar={() => setHojaEntrada(true)} onMenu={() => setMenu(true)} />

      {/* ---------- Portada: el flyer es la portada ---------- */}
      <section
        className="mx-auto grid max-w-[1440px] gap-8 px-5 pt-2 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-20 lg:px-10 lg:pt-4"
        aria-labelledby="titulo-noche"
      >
        <div>
          <ChipsDeEvento elegida={noche} onElegir={cambiarNoche} />

          <div ref={flyerRef} className="relative mx-auto mt-5 w-full max-w-[460px] lg:mx-0 lg:max-w-none">
            {/* El color del Evento se nota en el fondo aunque la foto sea oscura (decisión 126) */}
            <span className="resplandor pointer-events-none absolute inset-0 -z-10 rounded-[10px]" aria-hidden />
            <motion.div
              drag="x"
              dragSnapToOrigin
              dragElastic={0.3}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={soltar}
              style={{ touchAction: "pan-y" }}
              className="cursor-grab active:cursor-grabbing"
            >
              <AnimatePresence mode="popLayout" initial={false} custom={sentido}>
                <motion.div
                  key={noche.id}
                  custom={sentido}
                  variants={{
                    fuera: (s: number) => ({ x: 60 * s, opacity: 0, rotate: 2 * s }),
                    dentro: { x: 0, opacity: 1, rotate: 0 },
                    sale: (s: number) => ({ x: -60 * s, opacity: 0, rotate: -2 * s }),
                  }}
                  initial="fuera"
                  animate="dentro"
                  exit="sale"
                  transition={{ duration: 0.45, ease }}
                >
                  <Flyer noche={noche} desde={desde} prioridad={noche.id === inicial} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        <div className="lg:pt-24">
          <p className={T.cuerpo} style={{ color: noche.tinta.banda }}>
            {noche.fecha}, desde las {noche.hora}
          </p>
          <h1 id="titulo-noche" className={`mt-4 ${T.display}`}>
            {noche.titulo.join(" ")}
          </h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className={`${T.cuerpo} text-white/80`}>{noche.genero}</p>
            <button
              type="button"
              onClick={compartir}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-[15px] font-semibold transition-colors hover:bg-white/10"
            >
              <Share2 className="size-4" aria-hidden />
              Compartir
            </button>
          </div>

          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {noche.lineup.map((l) => (
              <li key={l.quien} className="border-t border-white/15 py-3">
                <span className={`block ${T.chico} text-white/70`}>{l.rol}</span>
                <span className="mt-1 block font-display text-[28px] leading-[0.95] text-balance">{l.quien.toUpperCase()}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 sm:gap-8">
            {TIPOS_DE_ENTRADA.map((t) => (
              <Cupo
                key={t}
                nombre={tiposDeEntrada[t].nombre}
                libres={libres(t)}
                total={noche[t].cupo}
                color={noche.tinta[tiposDeEntrada[t].tinta]}
                nota={tiposDeEntrada[t].nota}
              />
            ))}
          </div>

          <div className="mt-10 hidden gap-3 lg:flex">
            <button
              type="button"
              onClick={() => setHojaEntrada(true)}
              className={`min-h-14 rounded-full px-8 text-[17px] font-semibold transition-transform hover:-translate-y-0.5 ${ACENTO}`}
            >
              Comprar Entrada desde S/{desde}
            </button>
            <a
              href="#boxes"
              className="inline-flex min-h-14 items-center rounded-full border border-white/25 px-8 text-[17px] font-semibold transition-colors hover:bg-white/10"
            >
              Separar un Box
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Cartelera: los Flyers de cada fecha entre fotos de la pista ---------- */}
      <section id="eventos" className="mx-auto mt-20 max-w-[1440px] scroll-mt-36 lg:mt-32 lg:px-10" aria-labelledby="titulo-cartelera">
        <div className="px-5 lg:px-0">
          <h2 id="titulo-cartelera" className={T.h2}>
            LO QUE SE VIENE
          </h2>
          <p className={`mt-3 ${T.cuerpo} text-white/75`}>Toca un flyer para ver esa noche y comprar tu Entrada.</p>
        </div>
        <div className="mt-6">
          <Cartelera elegida={noche} onElegir={verEnPortada} />
        </div>
      </section>

      {/* ---------- Plano de Boxes ---------- */}
      <section id="boxes" className="mx-auto mt-24 max-w-[1440px] scroll-mt-36 px-5 lg:mt-32 lg:px-10" aria-labelledby="titulo-boxes">
        <h2 id="titulo-boxes" className={T.h2}>
          ELIGE TU BOX
        </h2>
        <p className={`mt-3 ${T.cuerpo} text-white/75`}>Toca un Box con color en el Plano para ver qué incluye.</p>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <Plano noche={noche} estados={estados} elegido={boxElegido?.id ?? null} zona={zona} onZona={verZona} onElegir={elegirBox} />

          {/* Panel lateral solo en PC (decisión 61) */}
          <aside
            className="hidden rounded-[18px] border border-white/10 bg-white/[0.04] p-6 lg:sticky lg:top-36 lg:block"
            aria-live="polite"
          >
            {boxElegido ? (
              <>
                <h3 className="font-display text-[40px] leading-none">BOX {boxElegido.id}</h3>
                <DetalleBox box={boxElegido} onSeparar={() => setPedido({ tipo: "box", noche, box: boxElegido })} />
              </>
            ) : (
              <>
                <Image
                  src="/demos/discoteca/box-bengalas.webp"
                  alt="Botellas con bengalas en alto, camino a un Box"
                  width={1000}
                  height={750}
                  sizes="332px"
                  className="mb-6 aspect-[16/10] w-full rounded-[10px] object-cover"
                />
                <h3 className="font-display text-[32px] leading-none">BOXES LIBRES</h3>
                <ul className="mt-4 divide-y divide-white/10">
                  {libresPorNivel.map(({ k, n, libres: l }) => (
                    <li key={k} className="flex items-center justify-between py-3">
                      <span className="flex items-center gap-3 text-[17px]">
                        <span className="size-3.5 rounded-[3px]" style={{ background: n.color }} aria-hidden />
                        {n.nombre}, S/{n.precio}
                      </span>
                      <span className="text-[15px] text-white/70">{l === 0 ? "Sin cupo" : `${l} libre${l > 1 ? "s" : ""}`}</span>
                    </li>
                  ))}
                </ul>
                <p className={`mt-4 ${T.chico} text-white/70`}>Elige uno en el Plano para ver qué incluye y separarlo.</p>
              </>
            )}
          </aside>
        </div>
      </section>

      <Pie />

      {/* ---------- Barra fija: solo en celular ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-black/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-lg gap-3">
          <button
            type="button"
            onClick={() => setHojaEntrada(true)}
            className={`min-h-14 flex-1 rounded-full text-[17px] font-semibold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white ${ACENTO}`}
          >
            Comprar Entrada desde S/{desde}
          </button>
          <a href="#boxes" className="grid min-h-14 place-items-center rounded-full border border-white/25 px-6 text-[17px] font-semibold">
            Box
          </a>
        </div>
      </div>

      {/* ---------- Menú: solo en celular ---------- */}
      <Hoja abierta={menu} titulo="MENÚ" onCerrar={() => setMenu(false)}>
        <ul className="mt-4 divide-y divide-white/10">
          {SECCIONES.map((s) => (
            <li key={s.href}>
              <a href={s.href} onClick={() => setMenu(false)} className="flex min-h-16 items-center text-[22px] font-semibold">
                {s.nombre}
              </a>
            </li>
          ))}
        </ul>
      </Hoja>

      {/* ---------- Hoja de compra: elegir y pagar en 2 toques ---------- */}
      <Hoja abierta={hojaEntrada} titulo={noche.titulo.join(" ")} onCerrar={() => setHojaEntrada(false)}>
        <p className="mt-1 text-[15px] text-white/70">{noche.fecha}</p>
        <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de Entrada">
          {TIPOS_DE_ENTRADA.map((t) => {
            const quedan = libres(t);
            const activo = tipoEntrada === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={activo}
                disabled={quedan <= 0}
                onClick={() => setTipoEntrada(t)}
                className="rounded-[12px] border-2 p-4 text-left transition-colors disabled:opacity-50"
                style={{
                  borderColor: activo ? "var(--acento)" : C.line,
                  background: activo ? `color-mix(in srgb, var(--acento) 10%, transparent)` : "transparent",
                }}
              >
                <span className="block font-display text-[26px] leading-none">{tiposDeEntrada[t].nombre.toUpperCase()}</span>
                <span className="mt-2 block font-display text-[34px] leading-none" style={{ color: activo ? "var(--acento)" : C.fg }}>
                  S/{noche[t].precio}
                </span>
                <span className="mt-1 block text-[14px] text-white/70">{quedan <= 0 ? "Agotada" : `Quedan ${quedan}`}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            aria-label="Una Entrada menos"
            onClick={() => setCantidad(Math.max(1, cantidad - 1))}
            className="grid size-12 place-items-center rounded-full border border-white/20"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="w-10 text-center font-display text-[36px] tabular-nums" aria-live="polite">
            {cantidadReal}
          </span>
          <button
            type="button"
            aria-label="Una Entrada más"
            onClick={() => setCantidad(Math.min(maxCantidad, cantidad + 1))}
            className="grid size-12 place-items-center rounded-full border border-white/20"
          >
            <Plus className="size-4" aria-hidden />
          </button>
          <span className="text-[16px] text-white/70">personas</span>
        </div>
        <button
          type="button"
          disabled={cantidadReal === 0}
          onClick={() => {
            setHojaEntrada(false);
            setPedido({ tipo: "entrada", noche, tipoEntrada, cantidad: cantidadReal });
          }}
          className={`mt-6 min-h-14 w-full rounded-full text-[17px] font-semibold transition-transform active:scale-[0.98] disabled:opacity-40 ${ACENTO}`}
        >
          {cantidadReal === 0 ? "Agotada" : `Pagar S/ ${cantidadReal * precioEntrada}`}
        </button>
      </Hoja>

      {/* ---------- Hoja del Box elegido: solo en celular ---------- */}
      <Hoja
        abierta={!escritorio && !!boxElegido && !pedido}
        titulo={boxElegido ? `BOX ${boxElegido.id}` : ""}
        onCerrar={() => setBoxElegido(null)}
      >
        {boxElegido && <DetalleBox box={boxElegido} onSeparar={() => setPedido({ tipo: "box", noche, box: boxElegido })} />}
      </Hoja>

      <PagoSimulado open={!!pedido} monto={monto} concepto={concepto} tema={tema} onClose={() => setPedido(null)} onAprobado={aprobado} />
      <PaseDialog pase={pase} onCerrar={() => setPase(null)} />
    </div>
  );
}

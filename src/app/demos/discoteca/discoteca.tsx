"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Minus, Plus, QrCode, Ticket } from "lucide-react";

const C = { bg: "#07070A", panel: "#111116", line: "#24242C", fg: "#F2F2F2", mute: "#8A8A96", lime: "#C6FF3D", pink: "#FF3DA8" };

const eventos = [
  { id: "e1", fecha: "SÁB 10 ENE", nombre: "ÓRBITA PRESENTA: LUNA ROJA", genero: "Reggaetón · Perreo", dj: "DJ Mauri + Nayra B2B" },
  { id: "e2", fecha: "VIE 16 ENE", nombre: "CUMBIA BAR", genero: "Cumbia · Salsa", dj: "Orquesta en vivo" },
  { id: "e3", fecha: "SÁB 17 ENE", nombre: "TECHNO ROOM 04", genero: "Techno · House", dj: "Kael (CL)" },
];

const entradas = [
  { id: "free", name: "Free hasta 12:30", price: 0, cupo: 300, vendidas: 236, note: "Ingreso con QR personal" },
  { id: "general", name: "General", price: 30, cupo: 400, vendidas: 182, note: "Incluye un trago de la casa" },
  { id: "vip", name: "VIP", price: 70, cupo: 80, vendidas: 61, note: "Zona VIP + ingreso preferente" },
];

// Plano: x, y, ancho, alto (en unidades del SVG)
const boxes = [
  { id: "B1", x: 20, y: 40, w: 70, h: 50, cap: 8, min: 450, taken: true },
  { id: "B2", x: 20, y: 105, w: 70, h: 50, cap: 8, min: 450, taken: false },
  { id: "B3", x: 20, y: 170, w: 70, h: 50, cap: 8, min: 450, taken: false },
  { id: "B4", x: 310, y: 40, w: 70, h: 50, cap: 8, min: 450, taken: false },
  { id: "B5", x: 310, y: 105, w: 70, h: 50, cap: 8, min: 450, taken: true },
  { id: "B6", x: 310, y: 170, w: 70, h: 50, cap: 8, min: 450, taken: false },
  { id: "V1", x: 120, y: 205, w: 70, h: 45, cap: 12, min: 900, taken: false },
  { id: "V2", x: 210, y: 205, w: 70, h: 45, cap: 12, min: 900, taken: true },
];

const subscribe = () => () => {};
const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

function nextSaturday() {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  d.setHours(23, 0, 0, 0);
  return d.getTime();
}

function Countdown() {
  const mounted = useMounted();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = mounted ? nextSaturday() : 0;
  const diff = now && target ? Math.max(0, target - now) : 0;
  const parts = [
    [Math.floor(diff / 864e5), "días"],
    [Math.floor(diff / 36e5) % 24, "horas"],
    [Math.floor(diff / 6e4) % 60, "min"],
    [Math.floor(diff / 1e3) % 60, "seg"],
  ] as const;
  return (
    <div className="flex gap-3">
      {parts.map(([v, l]) => (
        <div key={l} className="w-[72px] rounded-2xl border py-3 text-center" style={{ borderColor: C.line, background: C.panel }}>
          <div className="font-display text-[26px] tabular-nums" style={{ color: C.lime }}>
            {now ? String(v).padStart(2, "0") : "--"}
          </div>
          <div className="text-[11px] uppercase" style={{ color: C.mute }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

export function Discoteca() {
  const [evento, setEvento] = useState("e1");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [box, setBox] = useState<string | null>(null);
  const [comprado, setComprado] = useState(false);

  const total = entradas.reduce((a, e) => a + (qty[e.id] ?? 0) * e.price, 0);
  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const selBox = boxes.find((b) => b.id === box);
  const ev = eventos.find((e) => e.id === evento)!;

  return (
    <div style={{ background: C.bg, color: C.fg }} className="min-h-screen overflow-hidden">
      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-5 pt-14 pb-16">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full blur-[120px]"
          style={{ background: C.lime, opacity: 0.16 }}
          animate={{ scale: [1, 1.15, 1], x: [0, -40, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <p className="relative text-[12px] tracking-[0.3em]" style={{ color: C.lime }}>CLUB ÓRBITA · LIMA</p>
        <h1 className="relative mt-6 font-display text-[clamp(2.6rem,9vw,7rem)] leading-[0.9] font-bold tracking-tight uppercase">
          La noche
          <br />
          empieza <span style={{ color: C.lime }}>aquí.</span>
        </h1>
        <div className="relative mt-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-[13px]" style={{ color: C.mute }}>Próximo sábado, puertas 23:00</p>
            <Countdown />
          </div>
          <a href="#entradas" className="rounded-full px-7 py-4 font-display text-[14px] font-semibold uppercase" style={{ background: C.lime, color: C.bg }}>
            Comprar entradas
          </a>
        </div>
      </section>

      {/* Eventos */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="mb-5 font-display text-[14px] tracking-[0.2em] uppercase" style={{ color: C.mute }}>Agenda</h2>
        <div className="divide-y border-y" style={{ borderColor: C.line }}>
          {eventos.map((e) => (
            <button key={e.id} onClick={() => setEvento(e.id)} className="group grid w-full gap-2 py-6 text-left md:grid-cols-[160px_1fr_auto] md:items-center" style={{ borderColor: C.line }}>
              <span className="font-display text-[14px]" style={{ color: evento === e.id ? C.lime : C.mute }}>{e.fecha}</span>
              <span>
                <span className="block font-display text-[clamp(1.2rem,3vw,2rem)] font-semibold transition-transform group-hover:translate-x-2">{e.nombre}</span>
                <span className="text-[13px]" style={{ color: C.mute }}>{e.genero} · {e.dj}</span>
              </span>
              <span className="text-[13px]" style={{ color: evento === e.id ? C.lime : C.mute }}>{evento === e.id ? "● Seleccionado" : "Ver entradas →"}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="entradas" className="mx-auto grid max-w-6xl gap-6 px-5 pb-24 lg:grid-cols-2">
        {/* Entradas */}
        <div className="rounded-[28px] border p-6" style={{ background: C.panel, borderColor: C.line }}>
          <h2 className="flex items-center gap-2 font-display text-[20px] font-semibold"><Ticket className="size-5" style={{ color: C.lime }} /> Entradas</h2>
          <p className="mt-1 text-[13px]" style={{ color: C.mute }}>{ev.nombre} · {ev.fecha}</p>
          <div className="mt-6 space-y-3">
            {entradas.map((e) => {
              const q = qty[e.id] ?? 0;
              const pct = Math.round((e.vendidas / e.cupo) * 100);
              return (
                <div key={e.id} className="rounded-2xl border p-4" style={{ borderColor: q ? C.lime : C.line }}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[16px] font-medium">{e.name}</p>
                      <p className="text-[12px]" style={{ color: C.mute }}>{e.note}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-[16px]">{e.price ? `S/ ${e.price}` : "Gratis"}</span>
                      <div className="flex items-center gap-2 rounded-full border px-1 py-1" style={{ borderColor: C.line }}>
                        <button aria-label="Menos" onClick={() => setQty({ ...qty, [e.id]: Math.max(0, q - 1) })} className="grid size-7 place-items-center rounded-full" style={{ background: C.line }}><Minus className="size-3.5" /></button>
                        <span className="w-4 text-center text-[14px] tabular-nums">{q}</span>
                        <button aria-label="Más" onClick={() => setQty({ ...qty, [e.id]: Math.min(6, q + 1) })} className="grid size-7 place-items-center rounded-full" style={{ background: C.lime, color: C.bg }}><Plus className="size-3.5" /></button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                    <motion.div className="h-full rounded-full" style={{ background: pct > 75 ? C.pink : C.lime }} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                  <p className="mt-1.5 text-[11px]" style={{ color: pct > 75 ? C.pink : C.mute }}>
                    {pct > 75 ? `¡Quedan ${e.cupo - e.vendidas}!` : `${pct}% vendido`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Plano de boxes */}
        <div className="rounded-[28px] border p-6" style={{ background: C.panel, borderColor: C.line }}>
          <h2 className="font-display text-[20px] font-semibold">Reserva tu box</h2>
          <p className="mt-1 text-[13px]" style={{ color: C.mute }}>Toca un box libre en el plano</p>
          <svg viewBox="0 0 400 270" className="mt-5 w-full" role="img" aria-label="Plano del local">
            <rect x="1" y="1" width="398" height="268" rx="18" fill="none" stroke={C.line} />
            <rect x="130" y="20" width="140" height="40" rx="8" fill={C.line} />
            <text x="200" y="45" textAnchor="middle" fontSize="11" fill={C.mute} letterSpacing="3">CABINA DJ</text>
            <rect x="115" y="75" width="170" height="115" rx="12" fill="none" stroke={C.line} strokeDasharray="4 5" />
            <text x="200" y="137" textAnchor="middle" fontSize="11" fill={C.mute} letterSpacing="3">PISTA</text>
            {boxes.map((b) => {
              const sel = box === b.id;
              return (
                <motion.g
                  key={b.id}
                  role="button"
                  aria-label={`Box ${b.id} ${b.taken ? "ocupado" : "libre"}`}
                  onClick={() => !b.taken && setBox(b.id)}
                  whileHover={b.taken ? undefined : { scale: 1.05 }}
                  style={{ cursor: b.taken ? "not-allowed" : "pointer", transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px` }}
                >
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={sel ? C.lime : b.taken ? "#1A1A20" : "transparent"} stroke={b.taken ? C.line : C.lime} strokeOpacity={b.taken ? 1 : 0.6} />
                  <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={sel ? C.bg : b.taken ? "#44444F" : C.fg}>
                    {b.id}
                  </text>
                </motion.g>
              );
            })}
          </svg>
          <div className="mt-3 flex gap-5 text-[12px]" style={{ color: C.mute }}>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border" style={{ borderColor: C.lime }} /> Libre</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: "#1A1A20", border: `1px solid ${C.line}` }} /> Ocupado</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: C.lime }} /> Tu box</span>
          </div>
          <AnimatePresence mode="wait">
            {selBox && (
              <motion.div key={selBox.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-2xl border p-4 text-[14px]" style={{ borderColor: C.line }}>
                <div className="flex justify-between"><span style={{ color: C.mute }}>Box</span><span>{selBox.id} · hasta {selBox.cap} personas</span></div>
                <div className="mt-1.5 flex justify-between"><span style={{ color: C.mute }}>Consumo mínimo</span><span>S/ {selBox.min}</span></div>
                <div className="mt-1.5 flex justify-between"><span style={{ color: C.mute }}>Adelanto por Yape</span><span style={{ color: C.lime }}>S/ {Math.round(selBox.min * 0.3)}</span></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Barra de pago */}
      <AnimatePresence>
        {(count > 0 || selBox) && (
          <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-full border py-2.5 pr-2.5 pl-6" style={{ background: "#16161CEE", borderColor: C.line, backdropFilter: "blur(12px)" }}>
            <span className="text-[14px]">
              {count > 0 && `${count} entrada${count > 1 ? "s" : ""}`}
              {count > 0 && selBox && " + "}
              {selBox && `Box ${selBox.id}`}
              <span className="ml-2 font-display" style={{ color: C.lime }}>S/ {total + (selBox ? Math.round(selBox.min * 0.3) : 0)}</span>
            </span>
            <button onClick={() => setComprado(true)} className="rounded-full px-5 py-3 font-display text-[12px] font-semibold uppercase" style={{ background: C.lime, color: C.bg }}>
              Pagar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmación con QR */}
      <AnimatePresence>
        {comprado && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setComprado(false)}>
            <motion.div initial={{ scale: 0.9, rotate: -3 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} className="w-full max-w-xs rounded-[28px] p-6 text-center" style={{ background: C.lime, color: C.bg }} onClick={(e) => e.stopPropagation()}>
              <p className="font-display text-[12px] tracking-[0.2em]">TU PASE · {ev.fecha}</p>
              <QrCode className="mx-auto mt-5 size-40" strokeWidth={1.1} />
              <p className="mt-4 font-display text-[18px] font-bold">{ev.nombre}</p>
              <p className="mt-1 text-[13px]">Muestra este QR en la puerta. También te llegó por WhatsApp.</p>
              <button onClick={() => setComprado(false)} className="mt-6 rounded-full px-5 py-2.5 text-[13px] font-semibold" style={{ background: C.bg, color: C.lime }}>Cerrar</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

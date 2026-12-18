"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { CupSoda, Drumstick, Flame, Minus, Plus, ShoppingBag, Sandwich, X } from "lucide-react";
import { waLink } from "@/lib/site";

const C = { cream: "#F6E7C8", ink: "#2A1508", red: "#D7261E", mustard: "#F2B33D", brown: "#7A3E1D" };

type Item = { id: string; cat: string; name: string; desc: string; price: number; tag?: string };

const cats = [
  { id: "combos", label: "Combos", icon: Flame },
  { id: "broaster", label: "Broaster", icon: Drumstick },
  { id: "sanguches", label: "Sánguches", icon: Sandwich },
  { id: "bebidas", label: "Bebidas", icon: CupSoda },
];

const menu: Item[] = [
  { id: "c1", cat: "combos", name: "Combo Familiar", desc: "8 piezas, papas familiares, ensalada y gaseosa 1.5 L", price: 69.9, tag: "Más pedido" },
  { id: "c2", cat: "combos", name: "Combo Dúo", desc: "4 piezas, papas medianas y 2 gaseosas personales", price: 38.9 },
  { id: "c3", cat: "combos", name: "Combo Personal", desc: "2 piezas, papas y gaseosa personal", price: 19.9 },
  { id: "b1", cat: "broaster", name: "1/4 Broaster", desc: "Pierna o pecho, papas y ensalada", price: 16.5 },
  { id: "b2", cat: "broaster", name: "Alitas x8", desc: "BBQ, acevichadas o picantes", price: 24.9, tag: "Nuevo" },
  { id: "b3", cat: "broaster", name: "Mostrito", desc: "1/8 broaster con chaufa y papas", price: 17.9 },
  { id: "s1", cat: "sanguches", name: "Sánguche Broaster", desc: "Pechuga crocante, lechuga y salsa de la casa", price: 13.9 },
  { id: "s2", cat: "sanguches", name: "Salchipapa Brava", desc: "Hot dog, papas, huevo y cremas", price: 14.5 },
  { id: "d1", cat: "bebidas", name: "Chicha morada 1 L", desc: "Hecha en casa", price: 9.0 },
  { id: "d2", cat: "bebidas", name: "Inca Kola 1.5 L", desc: "Bien helada", price: 9.5 },
];

const zonas = [
  { id: "z1", label: "Pueblo Libre", fee: 4 },
  { id: "z2", label: "Magdalena", fee: 5 },
  { id: "z3", label: "Jesús María", fee: 6 },
  { id: "z0", label: "Recojo en tienda", fee: 0 },
];

const pen = (n: number) => `S/ ${n.toFixed(2)}`;

export function Brosteria() {
  const [cat, setCat] = useState("combos");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [zona, setZona] = useState("z1");
  const [pago, setPago] = useState("Yape");

  const lines = useMemo(
    () => Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => ({ item: menu.find((m) => m.id === id)!, q })),
    [cart],
  );
  const count = lines.reduce((a, l) => a + l.q, 0);
  const subtotal = lines.reduce((a, l) => a + l.q * l.item.price, 0);
  const fee = zonas.find((z) => z.id === zona)!.fee;

  const add = (id: string, d: number) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));

  const message = [
    "Hola Don Lucho, quiero pedir:",
    ...lines.map((l) => `• ${l.q} x ${l.item.name} (${pen(l.q * l.item.price)})`),
    `Entrega: ${zonas.find((z) => z.id === zona)!.label}`,
    `Pago: ${pago}`,
    `Total: ${pen(subtotal + fee)}`,
  ].join("\n");

  return (
    <div style={{ background: C.cream, color: C.ink }} className="min-h-screen font-display">
      {/* Cabecera */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-11 place-items-center rounded-full" style={{ background: C.red, color: C.cream }}>
            <Drumstick className="size-5" />
          </span>
          <div className="leading-none">
            <p className="text-[19px] font-extrabold tracking-tight">Don Lucho</p>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: C.brown }}>
              Broaster · desde 1998
            </p>
          </div>
        </div>
        <p className="hidden text-[14px] font-medium md:block">Abierto hoy · 12:00 – 23:00</p>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-8 px-5 pt-6 pb-14 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(3.2rem,10vw,7.5rem)] leading-[0.85] font-extrabold tracking-[-0.04em]"
          >
            Crocante
            <br />
            <span style={{ color: C.red }}>de verdad.</span>
          </motion.h1>
          <p className="mt-6 max-w-md text-[17px] leading-snug font-medium" style={{ color: C.brown }}>
            Pide en 3 toques. Te llega caliente en 35 minutos o recógelo sin hacer cola.
          </p>
        </div>
        <motion.div
          initial={{ rotate: -8, scale: 0.9, opacity: 0 }}
          animate={{ rotate: -4, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.2 }}
          className="justify-self-start rounded-[28px] p-6 md:justify-self-end"
          style={{ background: C.mustard }}
        >
          <p className="text-[12px] font-bold tracking-[0.18em] uppercase">Martes de alitas</p>
          <p className="mt-2 text-[44px] leading-none font-extrabold">2x1</p>
          <p className="mt-1 text-[14px] font-semibold">en Alitas x8, solo por la web</p>
        </motion.div>
      </section>

      {/* Categorías */}
      <nav className="sticky top-10 z-30 border-y" style={{ background: C.cream, borderColor: "#2A150822" }}>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className="relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-bold"
              style={{ color: cat === c.id ? C.cream : C.ink }}
            >
              {cat === c.id && (
                <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full" style={{ background: C.ink }} transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              <c.icon className="relative size-4" />
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Carta */}
      <section className="mx-auto max-w-6xl px-5 py-8 pb-32">
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {menu
              .filter((m) => m.cat === cat)
              .map((m, i) => {
                const q = cart[m.id] ?? 0;
                const Icon = cats.find((c) => c.id === m.cat)!.icon;
                return (
                  <motion.article
                    key={m.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-col rounded-[24px] bg-white/55 p-5"
                  >
                    <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[18px]" style={{ background: i % 2 ? C.mustard : C.red }}>
                      <Icon className="size-20" style={{ color: i % 2 ? C.ink : C.cream }} strokeWidth={1.4} />
                      {m.tag && (
                        <span className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase" style={{ background: C.cream }}>
                          {m.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-[21px] leading-tight font-extrabold tracking-tight">{m.name}</h3>
                    <p className="mt-1 text-[14px] leading-snug font-medium" style={{ color: C.brown }}>{m.desc}</p>
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="text-[20px] font-extrabold">{pen(m.price)}</span>
                      {q === 0 ? (
                        <motion.button whileTap={{ scale: 0.92 }} onClick={() => add(m.id, 1)} className="rounded-full px-5 py-2.5 text-[14px] font-bold" style={{ background: C.ink, color: C.cream }}>
                          Agregar
                        </motion.button>
                      ) : (
                        <div className="flex items-center gap-3 rounded-full px-1.5 py-1.5" style={{ background: C.ink, color: C.cream }}>
                          <button aria-label="Quitar" onClick={() => add(m.id, -1)} className="grid size-8 place-items-center rounded-full bg-white/10"><Minus className="size-4" /></button>
                          <motion.span key={q} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-4 text-center font-bold">{q}</motion.span>
                          <button aria-label="Agregar" onClick={() => add(m.id, 1)} className="grid size-8 place-items-center rounded-full bg-white/10"><Plus className="size-4" /></button>
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Botón carrito */}
      <AnimatePresence>
        {count > 0 && !open && (
          <motion.button
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={() => setOpen(true)}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center justify-between rounded-full px-6 py-4 text-[16px] font-bold shadow-2xl"
            style={{ background: C.red, color: C.cream }}
          >
            <span className="flex items-center gap-2"><ShoppingBag className="size-5" /> Ver pedido · {count}</span>
            <span>{pen(subtotal)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Hoja del pedido */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] max-w-lg overflow-y-auto rounded-t-[28px] p-6"
              style={{ background: C.cream }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[26px] font-extrabold tracking-tight">Tu pedido</h2>
                <button aria-label="Cerrar" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full bg-black/5"><X className="size-4" /></button>
              </div>
              <ul className="mt-4 divide-y" style={{ borderColor: "#2A150822" }}>
                {lines.map((l) => (
                  <li key={l.item.id} className="flex items-center justify-between py-3 text-[15px] font-semibold">
                    <span>{l.q} × {l.item.name}</span>
                    <span>{pen(l.q * l.item.price)}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[13px] font-bold tracking-[0.14em] uppercase" style={{ color: C.brown }}>Entrega</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {zonas.map((z) => (
                  <button key={z.id} onClick={() => setZona(z.id)} className="rounded-2xl border-2 px-3 py-2.5 text-left text-[14px] font-bold transition-colors" style={{ borderColor: zona === z.id ? C.ink : "#2A150822", background: zona === z.id ? "#fff8" : "transparent" }}>
                    {z.label}
                    <span className="block text-[12px] font-semibold" style={{ color: C.brown }}>{z.fee ? `+ ${pen(z.fee)}` : "Gratis"}</span>
                  </button>
                ))}
              </div>

              <p className="mt-5 text-[13px] font-bold tracking-[0.14em] uppercase" style={{ color: C.brown }}>Pago</p>
              <div className="mt-2 flex gap-2">
                {["Yape", "Plin", "Efectivo", "Tarjeta"].map((p) => (
                  <button key={p} onClick={() => setPago(p)} className="flex-1 rounded-full py-2.5 text-[14px] font-bold" style={{ background: pago === p ? C.ink : "#2A150810", color: pago === p ? C.cream : C.ink }}>
                    {p}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-end justify-between border-t pt-4" style={{ borderColor: "#2A150822" }}>
                <span className="text-[14px] font-semibold" style={{ color: C.brown }}>Total con delivery</span>
                <span className="text-[30px] font-extrabold">{pen(subtotal + fee)}</span>
              </div>
              <a href={waLink(message)} target="_blank" rel="noreferrer" className="mt-4 flex w-full justify-center rounded-full py-4 text-[16px] font-bold" style={{ background: C.red, color: C.cream }}>
                Enviar pedido por WhatsApp
              </a>
              <p className="mt-3 text-center text-[12px] font-medium" style={{ color: C.brown }}>
                En la demo el pedido llega al WhatsApp de PX Studio.
              </p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

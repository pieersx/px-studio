"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bike, ChefHat, MapPin, PackageCheck, X } from "lucide-react";
import { PagoSimulado, type Tema } from "@/components/demos/pago-simulado";
import { shortId, useLive } from "@/components/demos/live";
import { DemoCredits } from "@/components/demos/demo-bar";
import { C, KEY, cats, estados, menu, pen, titulo, zonas, type Cat, type Pedido } from "./data";
import { Plato, type Forma } from "./plato";

const tema: Tema = { bg: C.papel, fg: C.tostado, accent: C.tostado, accentFg: C.masa, muted: C.canela, line: C.linea };
const ancho = "mx-auto max-w-[1360px] px-5 md:px-10";

// Lugar de cada plato en la rejilla de su categoría (2 columnas en celular, 12 en PC).
const lugar: Record<string, { forma: Forma; className: string }> = {
  c1: { forma: "grande", className: "col-span-2 md:col-span-7 md:row-span-2" },
  c2: { forma: "chico", className: "md:col-span-5" },
  c3: { forma: "chico", className: "md:col-span-5" },
  b2: { forma: "grande", className: "col-span-2 md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1" },
  b1: { forma: "chico", className: "md:col-span-5 md:col-start-1 md:row-start-1" },
  b3: { forma: "chico", className: "md:col-span-5 md:col-start-1 md:row-start-2" },
  s2: { forma: "grande", className: "col-span-2 md:col-span-5" },
  s1: { forma: "grande", className: "col-span-2 md:col-span-7" },
  d1: { forma: "chico", className: "md:col-span-6" },
  d2: { forma: "chico", className: "md:col-span-6" },
};

type Vuelo = { key: number; src: string; x: number; y: number; hastaX: number; hastaY: number };

function irA(id: string) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
}

export function Brosteria() {
  const [cat, setCat] = useState<Cat>("combos");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [vuelos, setVuelos] = useState<Vuelo[]>([]);
  const [hoja, setHoja] = useState(false);
  const [zona, setZona] = useState("z1");
  const [nombre, setNombre] = useState("");
  const [pagando, setPagando] = useState(false);
  const [seguimiento, setSeguimiento] = useState<string | null>(null);
  const pedidos = useLive<Pedido>(KEY);
  const quieto = useReducedMotion();
  const navRef = useRef<HTMLDivElement>(null);
  const nVuelo = useRef(0);

  // La categoría marcada en la barra es la que está bajo ella al deslizar la carta.
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        const visible = es.find((e) => e.isIntersecting);
        if (visible) setCat(visible.target.id.replace("carta-", "") as Cat);
        // De vuelta en la portada no hay ninguna bajo la barra: se marca la primera.
        else if (document.getElementById("carta-combos")!.getBoundingClientRect().top > 130) setCat("combos");
      },
      { rootMargin: "-130px 0px -65% 0px" },
    );
    for (const c of cats) {
      const el = document.getElementById(`carta-${c.id}`);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  // En celular la barra se desliza de lado para que la categoría marcada siempre se vea.
  useEffect(() => {
    const nav = navRef.current;
    const activo = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && activo) nav.scrollTo({ left: activo.offsetLeft - 20 });
  }, [cat]);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => ({ item: menu.find((m) => m.id === id)!, q })),
    [cart],
  );
  const count = lines.reduce((a, l) => a + l.q, 0);
  const subtotal = lines.reduce((a, l) => a + l.q * l.item.price, 0);
  const z = zonas.find((x) => x.id === zona)!;
  const total = subtotal + z.fee;

  // Al agregar, la foto del plato vuela hasta el botón del pedido.
  const cambiar = (id: string, d: 1 | -1, desde: HTMLElement) => {
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));
    const foto = desde.closest("article")?.querySelector("img");
    if (d < 0 || quieto || !foto?.currentSrc) return;
    const r = foto.getBoundingClientRect();
    const v: Vuelo = {
      key: nVuelo.current++,
      src: foto.currentSrc,
      x: r.left + r.width / 2 - 48,
      y: Math.max(60, Math.min(r.top + r.height / 2, innerHeight - 160) - 48),
      hastaX: Math.max(16, (document.documentElement.clientWidth - 448) / 2) - 14,
      hastaY: innerHeight - 94,
    };
    setVuelos((vs) => [...vs, v]);
  };

  function confirmar(pago: string) {
    const id = shortId();
    const now = new Date();
    pedidos.add({
      id,
      hora: now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false }),
      cliente: nombre.trim() || "Cliente web",
      zona: z.label,
      items: lines.map((l) => ({ name: l.item.name, q: l.q })),
      total,
      pago,
      estado: "nuevo",
      live: true,
    });
    setPagando(false);
    setHoja(false);
    setCart({});
    setSeguimiento(id);
  }

  const pedidoActual = pedidos.items.find((p) => p.id === seguimiento);

  const carta = (id: Cat) => {
    const platos = menu.filter((m) => m.cat === id);
    return (
      <section id={`carta-${id}`} aria-labelledby={`titulo-${id}`} className="scroll-mt-24 pt-12 md:pt-20">
        <h2 id={`titulo-${id}`} className={`${ancho} ${titulo} text-[clamp(3.2rem,8vw,7rem)] leading-[0.9]`}>
          {cats.find((x) => x.id === id)!.titulo}
        </h2>
        {id === "alitas" ? (
          <div className="mt-6 md:mt-10">
            {platos.map((m, i) => (
              <Plato
                key={m.id}
                m={m}
                q={cart[m.id] ?? 0}
                forma="franja"
                claro={i === 0}
                onCambiar={(d, desde) => cambiar(m.id, d, desde)}
              />
            ))}
          </div>
        ) : (
          <div className={`${ancho} mt-6 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-12 md:gap-5`}>
            {platos.map((m) => (
              <Plato key={m.id} m={m} q={cart[m.id] ?? 0} {...lugar[m.id]} onCambiar={(d, desde) => cambiar(m.id, d, desde)} />
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div style={{ background: C.tostado, color: C.masa }} className="min-h-screen">
      {/* Portada: en celular la foto ocupa la pantalla; en PC se funde con el fondo y el título la pisa */}
      <section className="relative flex min-h-[calc(100svh-48px)] flex-col overflow-hidden md:min-h-[min(calc(100svh-48px),900px)]">
        <div className="absolute inset-x-0 top-0 -mb-px h-[80%] md:left-[34%] md:h-full">
          <Image
            src="/demos/brosteria/portada.webp"
            alt="Torre de pollo broaster recién frito con limón y cremas, sobre una mesa de madera"
            fill
            fetchPriority="high"
            loading="eager"
            sizes="(min-width: 768px) 66vw, 100vw"
            className="object-cover object-[50%_72%] md:object-[50%_62%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 md:hidden"
            style={{
              background: `linear-gradient(180deg, ${C.tostado}B3, transparent 24%, transparent 62%, ${C.tostado}CC 86%, ${C.tostado})`,
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden md:block"
            style={{
              background: `linear-gradient(180deg, ${C.tostado}CC, transparent 20%), linear-gradient(90deg, ${C.tostado}, ${C.tostado}99 18%, transparent 46%)`,
            }}
          />
        </div>

        <header className={`${ancho} relative flex w-full items-center justify-between gap-6 pt-5 md:pt-8`}>
          <span className={`${titulo} text-[28px] leading-none md:text-[34px]`}>Don Lucho</span>
          <p className="text-[16px] font-medium">Abierto hasta las 23:00</p>
        </header>

        <div className={`${ancho} relative mt-auto w-full pb-7 md:pb-14`}>
          <h1 className={`${titulo} text-[clamp(3.6rem,12vw,11rem)] leading-[0.86]`}>
            Cruje hasta
            <br />
            el hueso
          </h1>
          <div className="mt-5 flex flex-col gap-5 md:mt-9 md:flex-row-reverse md:items-center md:justify-end md:gap-8">
            <p className="text-[17px] leading-snug md:max-w-[36ch] md:text-[18px]">
              Pollo broaster en Pueblo Libre desde 1998. Te llega en 30 a 40 minutos, con delivery desde S/ 4.
            </p>
            <button
              onClick={() => irA("carta-combos")}
              className="min-h-14 shrink-0 rounded-full px-9 text-[19px] font-semibold transition-colors hover:bg-[#ffc94f]"
              style={{ background: C.aji, color: C.tostado }}
            >
              Pedir ahora
            </button>
          </div>
        </div>
      </section>

      <div className="pb-16 md:pb-24">
        <nav aria-label="Categorías de la carta" className="sticky top-12 z-30" style={{ background: C.tostado }}>
          <div
            ref={navRef}
            className="relative mx-auto flex max-w-[1360px] gap-1 overflow-x-auto px-3 py-2.5 [scrollbar-width:none] md:px-6"
          >
            {cats.map((c) => (
              <button
                key={c.id}
                onClick={() => irA(`carta-${c.id}`)}
                aria-current={cat === c.id ? "true" : undefined}
                className="min-h-11 shrink-0 rounded-full px-4 text-[17px] font-medium transition-colors"
                style={cat === c.id ? { background: C.masa, color: C.tostado } : { color: C.masa }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </nav>

        {carta("combos")}
        {carta("broaster")}

        {/* La cocina: el aceite a pantalla completa parte la carta en dos */}
        <section className="relative mt-16 flex min-h-[78svh] items-end overflow-hidden md:mt-28 md:min-h-[760px]">
          <Image
            src="/demos/brosteria/fritura.webp"
            alt="Pechugas de pollo dorándose en aceite hirviendo"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${C.tostado}, transparent 22%, transparent 40%, ${C.tostado}D9 82%, ${C.tostado})`,
            }}
          />
          <h2 className={`${ancho} ${titulo} relative w-full pb-10 text-[clamp(3.2rem,9.5vw,9rem)] leading-[0.88] md:pb-16`}>
            Se fríe
            <br />
            cuando lo pides
          </h2>
        </section>

        {carta("alitas")}
        {carta("sanguches")}
        {carta("bebidas")}
      </div>

      {/* Entrega: las mismas zonas y precios de la hoja del pedido */}
      <section className="grid md:grid-cols-2" style={{ background: C.aji, color: C.tostado }}>
        <div className="relative aspect-square md:aspect-auto md:min-h-[720px]">
          <Image
            src="/demos/brosteria/salsa.webp"
            alt="Salsa de la casa cayendo sobre pollo recién frito"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[50%_62%]"
          />
        </div>
        <div className="flex flex-col justify-center px-5 py-12 md:px-[max(2.5rem,6vw)]">
          <h2 className={`${titulo} text-[clamp(3rem,6vw,5.6rem)] leading-[0.9]`}>Te lo llevamos caliente</h2>
          <ul className="mt-8 max-w-md text-[19px]">
            {zonas.map((x) => (
              <li key={x.id} className="flex justify-between border-t-2 py-3.5 font-medium" style={{ borderColor: C.linea }}>
                {x.label} <span className="tabular-nums">{x.fee ? pen(x.fee) : "Gratis"}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={() => irA("carta-combos")}
            className="mt-7 min-h-14 rounded-full px-9 text-[18px] font-semibold md:self-start"
            style={{ background: C.tostado, color: C.masa }}
          >
            Volver a la carta
          </button>
        </div>
      </section>

      <div className="pb-20">
        <DemoCredits dark />
      </div>

      {/* Foto que vuela al pedido */}
      {vuelos.map((v) => (
        <motion.span
          key={v.key}
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 z-50 size-24 rounded-full bg-cover bg-center"
          style={{ backgroundImage: `url("${v.src}")` }}
          initial={{ x: v.x, y: v.y, scale: 1 }}
          animate={{ x: v.hastaX, y: v.hastaY, scale: 0.4 }}
          transition={{ duration: 0.55, x: { duration: 0.55, ease: "easeOut" }, y: { duration: 0.55, ease: [0.5, -0.25, 0.8, 0.6] } }}
          onAnimationComplete={() => setVuelos((vs) => vs.filter((x) => x.key !== v.key))}
        />
      ))}

      {/* Botón del pedido */}
      <AnimatePresence>
        {count > 0 && !hoja && (
          <motion.button
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={() => setHoja(true)}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex min-h-15 max-w-md items-center justify-between rounded-full py-2 pr-6 pl-2.5 text-[18px] font-semibold shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
            style={{ background: C.aji, color: C.tostado }}
          >
            <span className="flex items-center gap-3">
              <span
                className="grid size-11 place-items-center rounded-full text-[18px] tabular-nums"
                style={{ background: C.tostado, color: C.masa }}
              >
                {count}
              </span>
              Ver mi pedido
            </span>
            <span className="tabular-nums">{pen(subtotal)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Hoja del pedido */}
      <AnimatePresence>
        {hoja && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHoja(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Tu pedido"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90vh] max-w-lg overflow-y-auto rounded-t-[30px] p-6"
              style={{ background: C.papel, color: C.tostado }}
            >
              <div className="flex items-center justify-between">
                <h2 className={`${titulo} text-[34px] leading-none`}>Tu pedido</h2>
                <button
                  aria-label="Cerrar"
                  onClick={() => setHoja(false)}
                  className="grid size-11 place-items-center rounded-full"
                  style={{ background: C.linea }}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              <ul className="mt-3 space-y-3">
                {lines.map((l) => (
                  <li key={l.item.id} className="flex items-center gap-3">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl">
                      <Image src={l.item.img} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="flex-1 text-[15px] font-semibold leading-tight">
                      {l.q} × {l.item.name}
                    </span>
                    <span className="text-[15px] font-semibold">{pen(l.q * l.item.price)}</span>
                  </li>
                ))}
              </ul>

              <fieldset className="mt-6">
                <legend className="text-[16px] font-semibold" style={{ color: C.canela }}>
                  Entrega
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {zonas.map((x) => (
                    <button
                      key={x.id}
                      aria-pressed={zona === x.id}
                      onClick={() => setZona(x.id)}
                      className="min-h-14 rounded-2xl border-2 px-3 py-2 text-left text-[14px] font-semibold transition-colors"
                      style={{ borderColor: zona === x.id ? C.tostado : C.linea, background: zona === x.id ? "#fff" : "transparent" }}
                    >
                      {x.label}
                      <span className="block text-[14px] font-semibold" style={{ color: C.canela }}>
                        {x.fee ? `+ ${pen(x.fee)}` : "Gratis"}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block text-[16px] font-semibold" style={{ color: C.canela }}>
                Tu nombre
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  autoComplete="given-name"
                  placeholder="Para saber de quién es el pedido"
                  className="mt-2 w-full rounded-2xl border-2 bg-white px-4 py-3 text-[16px] font-semibold outline-none focus:border-[#170D07]"
                  style={{ borderColor: C.linea, color: C.tostado }}
                />
              </label>

              <div className="mt-6 flex items-end justify-between border-t pt-4" style={{ borderColor: C.linea }}>
                <span className="text-[14px] font-semibold" style={{ color: C.canela }}>
                  Total{z.fee ? " con delivery" : ""}
                </span>
                <span className={`${titulo} text-[36px] leading-none tabular-nums`}>{pen(total)}</span>
              </div>
              <button
                onClick={() => setPagando(true)}
                className="mt-4 flex min-h-14 w-full items-center justify-center rounded-full text-[17px] font-semibold"
                style={{ background: C.aji, color: C.tostado }}
              >
                Ir a pagar
              </button>
              <button
                onClick={() => confirmar("Efectivo")}
                className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full text-[15px] font-semibold"
                style={{ color: C.tostado }}
              >
                Pagar en efectivo al recibir
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <PagoSimulado
        open={pagando}
        monto={total}
        concepto={`Pedido Don Lucho · ${count} producto${count > 1 ? "s" : ""}`}
        tema={tema}
        onClose={() => setPagando(false)}
        onAprobado={confirmar}
      />

      {/* Seguimiento del pedido en vivo */}
      <AnimatePresence>
        {pedidoActual && (
          <motion.div
            className="fixed inset-0 z-[60] grid place-items-end bg-black/50 sm:place-items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Seguimiento del pedido"
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              className="w-full max-w-md rounded-t-[30px] p-6 sm:rounded-[30px]"
              style={{ background: C.papel, color: C.tostado }}
            >
              <p className="text-[16px]" style={{ color: C.canela }}>
                Pedido {pedidoActual.id}
              </p>
              <h2 className={`mt-1 ${titulo} text-[34px] leading-none`}>
                {pedidoActual.estado === "entregado" ? "¡Buen provecho!" : "¡Recibimos tu pedido!"}
              </h2>
              <ol className="mt-6 space-y-4" aria-live="polite">
                {[
                  { id: "nuevo", label: "Pedido recibido", Icon: PackageCheck },
                  { id: "cocina", label: "En cocina", Icon: ChefHat },
                  { id: "camino", label: "En camino", Icon: Bike },
                  { id: "entregado", label: "Entregado", Icon: MapPin },
                ].map((s, i) => {
                  const actual = estados.findIndex((e) => e.id === pedidoActual.estado);
                  const done = i <= actual;
                  return (
                    <li key={s.id} className="flex items-center gap-3">
                      <motion.span
                        animate={{
                          background: done ? C.aji : "#170D0714",
                          color: done ? C.tostado : C.canela,
                          scale: i === actual ? [1, 1.12, 1] : 1,
                        }}
                        transition={{ duration: 0.5 }}
                        className="grid size-10 place-items-center rounded-full"
                      >
                        <s.Icon className="size-5" aria-hidden />
                      </motion.span>
                      <span className={`text-[16px] font-semibold ${done ? "" : "opacity-60"}`}>{s.label}</span>
                    </li>
                  );
                })}
              </ol>
              {pedidoActual.estado === "nuevo" && (
                <p className="mt-6 rounded-2xl p-4 text-[14px] font-semibold" style={{ background: "#170D070d" }}>
                  Abre la{" "}
                  <Link href="/demos/brosteria/dueno" target="_blank" className="underline underline-offset-2" style={{ color: C.tostado }}>
                    Vista del dueño
                  </Link>{" "}
                  en otra pestaña: tu pedido ya está ahí. Muévelo a cocina y mira cómo cambia aquí.
                </p>
              )}
              <button
                onClick={() => setSeguimiento(null)}
                className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full text-[15px] font-semibold"
                style={{ background: C.tostado, color: C.masa }}
              >
                Seguir viendo la carta
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

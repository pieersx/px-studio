import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { LogoPX } from "@/components/logo-px";
import { demos, paquetes } from "@/lib/catalog";
import { site, waLink } from "@/lib/site";
import "./secciones.css";

const ancho = "mx-auto w-full max-w-[1440px] px-5 md:px-10";

/* ---------- Lo que ve el dueño ---------- */
export function LoQueVesTu() {
  return (
    <section aria-labelledby="titulo-dueno" className="relative overflow-hidden bg-paper pt-20 md:pt-32">
      <div className={ancho}>
        <h2 id="titulo-dueno" className="rotulo max-w-[13ch] text-[clamp(2.6rem,7.4vw,7.2rem)]">
          Y tú ves entrar cada venta.
        </h2>
        <p className="mt-6 max-w-[34ch] text-[clamp(1.15rem,1.6vw,1.4rem)] leading-snug text-ink-2">
          Pedidos, reservas y entradas caen en tu pantalla al instante. Sin cuaderno y sin buscar en el chat.
        </p>
      </div>
      <div className="mt-12 px-5 [perspective:1600px] md:mt-16 md:px-10">
        <div className="tableta mx-auto -mb-[9%] max-w-[1180px] rounded-[clamp(14px,2.2vw,30px)] bg-ink p-[clamp(7px,1vw,14px)] shadow-[0_50px_90px_-30px_rgba(17,17,16,0.55)]">
          <div className="relative aspect-[1280/800] overflow-hidden rounded-[clamp(8px,1.4vw,18px)]">
            <Image
              src="/home/don-lucho-pedidos.webp"
              alt="Vista del dueño de Don Lucho: ventas del día y pedidos nuevos, en cocina, en camino y entregados"
              fill
              sizes="(min-width: 1240px) 1160px, 94vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Precios: como la carta de un restaurante ---------- */
export function Precios() {
  return (
    <section id="precios" aria-labelledby="titulo-precios" className="scroll-mt-14 bg-ink py-20 text-paper md:py-32">
      <div className={ancho}>
        <h2 id="titulo-precios" className="rotulo text-[clamp(2.6rem,7.4vw,7.2rem)]">
          Precio cerrado.
        </h2>
        <ul className="mt-12 md:mt-20">
          {paquetes.map((p) => (
            <li key={p.nombre} className="border-t-2 border-paper/25 py-9 last:border-b-2 md:py-12">
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h3 className="rotulo text-[clamp(2.2rem,4.6vw,4.4rem)]">{p.nombre}</h3>
                <p className="rotulo text-[clamp(1.7rem,4.6vw,4.4rem)] tabular-nums">{p.rango}</p>
              </div>
              <div className="mt-5 grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_2fr_auto] lg:items-end">
                <p className="max-w-[30ch] text-[18px] leading-snug text-paper/80">
                  {p.para}, en {p.semanas}.
                </p>
                <ul className="grid gap-x-8 gap-y-2 text-[16px] leading-snug sm:grid-cols-2">
                  {p.incluye.slice(0, 4).map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4.5 shrink-0 text-signal" aria-hidden />
                      {x}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink(`Hola Piers, me interesa el paquete ${p.nombre}.`)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Pedir propuesta del paquete ${p.nombre}`}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-paper px-6 text-[16px] font-semibold transition-colors hover:bg-paper hover:text-ink"
                >
                  Pedir propuesta
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[16px] text-paper/80">
          Pagas en tres partes: 50 % al firmar, 30 % al aprobar el diseño y 20 % al publicar. Mantenimiento opcional desde S/ 150 al mes.
        </p>
      </div>
    </section>
  );
}

/* ---------- Las 6 Fases, en una sola línea ---------- */
const fases = [
  ["Contacto", "1–3 días"],
  ["Propuesta", "2 días"],
  ["Diseño", "Semana 1"],
  ["Desarrollo", "Semanas 2–4"],
  ["Lanzamiento", "Última semana"],
  ["Soporte", "Después"],
];

export function Proceso() {
  return (
    <section aria-labelledby="titulo-proceso" className="bg-paper-2 py-20 md:py-28">
      <div className={ancho}>
        <h2 id="titulo-proceso" className="rotulo max-w-[16ch] text-[clamp(2.2rem,5vw,4.8rem)]">
          Cada viernes ves cómo avanza.
        </h2>
        <ol className="mt-12 grid gap-y-0 md:mt-16 lg:grid-cols-6">
          {fases.map(([fase, cuando], i) => (
            <li
              key={fase}
              className="fase relative flex items-baseline justify-between gap-4 py-3.5 pl-9 lg:block lg:pt-10 lg:pl-0"
              data-ultima={i === fases.length - 1 || undefined}
            >
              <span className="block text-[20px] font-semibold tracking-tight">{fase}</span>
              <span className="text-[16px] text-ink-2 lg:mt-1 lg:block">{cuando}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Pie ---------- */
export function Pie() {
  const enlace = "inline-flex min-h-11 items-center text-[17px] underline-offset-4 hover:underline";
  return (
    <footer className="bg-ink pt-16 pb-10 text-paper md:pt-24">
      <div className={`${ancho} grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]`}>
        <div className="sm:col-span-2 lg:col-span-1">
          <LogoPX className="h-20 md:h-28" />
          <p className="mt-8 max-w-[24ch] text-[22px] leading-snug font-medium">
            Hola, soy {site.owner}. Diseño y programo webs para negocios de Lima.
          </p>
        </div>
        <nav aria-label="Demos">
          <ul>
            {demos.map((d) => (
              <li key={d.slug}>
                <Link href={`/demos/${d.slug}`} className={enlace}>
                  {d.nombre}, {d.negocio}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Contacto">
          <ul>
            <li>
              <a
                href={waLink("Hola Piers, vi tu página y quiero conversar sobre mi negocio.")}
                target="_blank"
                rel="noreferrer"
                className={enlace}
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className={enlace}>
                {site.email}
              </a>
            </li>
            <li>
              <Link href="/card" className={enlace}>
                Mi tarjeta
              </Link>
            </li>
            <li>
              <a href={site.github} target="_blank" rel="noreferrer" className={enlace}>
                GitHub
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <p className={`${ancho} mt-14 text-[15px] text-paper/75`}>
        © 2026 {site.brand}, {site.city}. Los negocios de las demos son inventados.
      </p>
    </footer>
  );
}

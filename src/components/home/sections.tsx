import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { demos, paquetes, soles } from "@/lib/catalog";
import { site, waLink } from "@/lib/site";
import { Cerca } from "@/components/cerca";
import { Browser, Phone } from "./phone";

function SectionLabel({ n, children, dark = false }: { n: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      className={`mb-10 flex items-baseline gap-4 border-t pt-5 font-mono text-[12px] tracking-wide uppercase ${dark ? "border-paper/15 text-paper/70" : "border-line text-ink-2"}`}
    >
      <span className={dark ? "text-signal" : "text-ink"}>{n}</span>
      <span>{children}</span>
    </div>
  );
}

const wrap = "mx-auto max-w-[1280px] px-5 md:px-10";

/* ---------- Cinta de rubros ---------- */
export function Marquee() {
  const items = ["Brosterías", "Barberías", "Discotecas", "Restaurantes", "Gimnasios", "Clínicas", "Tiendas", "Hoteles"];
  return (
    <div className="overflow-hidden border-y border-line bg-ink py-5 text-paper" aria-label="Rubros que atiendo">
      <div className="marquee flex w-max gap-10 font-serif text-[clamp(1.6rem,3vw,2.6rem)] italic">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-10" aria-hidden={i >= items.length}>
            {t}
            <span className="size-2 rounded-full bg-signal" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Catálogo de demos: capturas grandes ---------- */
// Celular, navegador y leyenda de cada demo. Se generan con bun run capturas:portada <demo> (decisión 72).
const capturas: Record<string, { movil: string; pc: string; leyenda: string }> = {
  brosteria: { movil: "brosteria-carta", pc: "brosteria-dueno", leyenda: "Carta con fotos y carrito + Vista del dueño" },
  barberia: { movil: "barberia-menu", pc: "barberia-dueno", leyenda: "Menú de cortes y reserva + Vista del dueño" },
  discoteca: { movil: "discoteca-plano", pc: "discoteca-pc", leyenda: "Plano de Boxes + versión PC" },
};

export function Work() {
  return (
    <section id="trabajo" className={`${wrap} py-28`}>
      <SectionLabel n="01">Demos por rubro</SectionLabel>
      <h2 className="mb-16 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
        Pruébalo <em className="text-ink-2">antes de pagarlo.</em>
      </h2>

      <div className="space-y-6">
        {demos.map((d, i) => (
          <Reveal key={d.slug}>
            <Link
              href={`/demos/${d.slug}`}
              className="group relative grid overflow-hidden rounded-[32px] md:grid-cols-[0.9fr_1.1fr]"
              style={{ background: d.bg, color: d.fg }}
            >
              <div className="flex flex-col p-8 md:p-12">
                <p className="font-mono text-[12px] tracking-[0.14em] uppercase opacity-70">
                  {String(i + 1).padStart(2, "0")} · {d.rubro}
                </p>
                <h3 className="mt-6 text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[0.95] font-semibold tracking-tight">{d.nombre}</h3>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {d.funciones.map((f, j) => (
                    <li
                      key={f}
                      className="rounded-full px-3.5 py-1.5 text-[14px] font-medium"
                      style={
                        j === 0
                          ? { background: d.accent, color: d.bg }
                          : { background: "color-mix(in srgb, currentColor 10%, transparent)" }
                      }
                    >
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-4 pt-12">
                  <p className="font-mono text-[12px] uppercase opacity-75">
                    {d.paquete} · desde {soles(d.desde)}
                  </p>
                  <span
                    className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-transform group-hover:-translate-y-0.5"
                    style={{ background: d.accent, color: d.bg }}
                  >
                    Probar demo <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
              </div>

              <Cerca className="relative min-h-[380px] overflow-hidden md:min-h-[520px]">
                <div className="absolute top-10 left-8 w-[150%] transition-transform duration-700 ease-out group-hover:-translate-x-3 md:top-14 md:left-10 md:w-[115%]">
                  <Browser src={`/home/${capturas[d.slug].pc}.webp`} alt="" />
                </div>
                <div className="absolute right-6 -bottom-16 w-[44%] max-w-[240px] rotate-[4deg] transition-transform duration-700 ease-out group-hover:-translate-y-4 group-hover:rotate-[2deg] md:right-12">
                  <Phone src={`/home/${capturas[d.slug].movil}.webp`} alt="" />
                </div>
                <span className="absolute bottom-6 left-8 z-10 rounded-full bg-black/70 px-3 py-1.5 text-[13px] text-white backdrop-blur md:left-10">
                  {capturas[d.slug].leyenda}
                </span>
              </Cerca>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Caso real ---------- */
export function CaseStudy() {
  const rows = [
    ["Antes", "Listas en papel y boxes por chat."],
    ["Ahora", "Entradas QR con cupo y adelanto por Yape."],
    ["Equipo", "Escáner en puerta y panel en vivo."],
  ];
  return (
    <section className="bg-ink py-28 text-paper">
      <div className={wrap}>
        <SectionLabel n="02" dark>
          Caso en curso · Discoteca en Lima
        </SectionLabel>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <Reveal>
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
              De la lista en papel a la <em className="text-signal">puerta con QR.</em>
            </h2>
          </Reveal>
          <dl className="divide-y divide-paper/15 border-y border-paper/15">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-2 py-6 md:grid-cols-[140px_1fr]">
                <dt className="font-mono text-[12px] tracking-wide text-paper/70 uppercase">{k}</dt>
                <dd className="text-[20px] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------- Paquetes ---------- */
export function Services() {
  return (
    <section id="servicios" className={`${wrap} py-28`}>
      <SectionLabel n="03">Precios</SectionLabel>
      <h2 className="mb-14 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
        Precio cerrado, <em className="text-ink-2">sin sorpresas.</em>
      </h2>
      <div className="grid gap-5 lg:grid-cols-3">
        {paquetes.map((p, i) => {
          const featured = p.nombre === "Pro";
          return (
            <Reveal key={p.nombre} delay={i * 0.08}>
              <article
                className={`flex h-full flex-col rounded-[26px] border p-7 ${featured ? "border-ink bg-ink text-paper" : "border-line"}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[22px] font-medium tracking-tight">{p.nombre}</h3>
                  {featured && (
                    <span className="rounded-full bg-signal px-2.5 py-1 font-mono text-[11px] text-ink uppercase">El más pedido</span>
                  )}
                </div>
                <p className={`mt-2 text-[15px] ${featured ? "text-paper/75" : "text-ink-2"}`}>{p.para}</p>
                <p className="mt-8 font-serif text-[44px] leading-none tracking-tight">{p.rango}</p>
                <p className={`mt-2 font-mono text-[12px] uppercase ${featured ? "text-paper/70" : "text-ink-2"}`}>{p.semanas}</p>
                <ul className="mt-8 space-y-3 text-[15px]">
                  {p.incluye.slice(0, 4).map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className={`mt-0.5 size-4 shrink-0 ${featured ? "text-signal" : "text-ink-2"}`} aria-hidden />
                      {x}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink(`Hola Piers, me interesa el paquete ${p.nombre}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-10 inline-flex min-h-12 items-center justify-center rounded-full px-5 text-[15px] font-medium ${featured ? "bg-paper text-ink" : "border border-ink/25 hover:border-ink"}`}
                >
                  Pedir propuesta
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-8 text-[14px] text-ink-2">Pagos 50 / 30 / 20 · Mantenimiento desde S/ 150 al mes.</p>
    </section>
  );
}

/* ---------- Proceso: las 6 Fases ---------- */
export function Process() {
  const steps = [
    ["1–3 días", "Contacto"],
    ["2 días", "Propuesta"],
    ["Semana 1", "Diseño"],
    ["Semanas 2–4", "Desarrollo"],
    ["Última semana", "Lanzamiento"],
    ["Después", "Soporte"],
  ];
  return (
    <section id="proceso" className="bg-paper-2/60 py-28">
      <div className={wrap}>
        <SectionLabel n="04">Cómo trabajamos</SectionLabel>
        <h2 className="mb-16 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
          Ves avances cada viernes, <em className="text-ink-2">no al final.</em>
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {steps.map(([when, title], i) => (
            <li key={title}>
              <Reveal delay={i * 0.06}>
                <div className="flex h-full flex-col rounded-[22px] border border-line bg-paper p-5">
                  <span className="font-serif text-[44px] leading-none italic">{i + 1}</span>
                  <span className="mt-8 text-[18px] font-medium tracking-tight">{title}</span>
                  <span className="mt-1 font-mono text-[12px] text-ink-2 uppercase">{when}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Stack ---------- */
export function Stack() {
  const items = [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind",
    "Motion",
    "Figma",
    "Supabase",
    "PostgreSQL",
    "Mercado Pago",
    "Culqi",
    "Yape",
    "WhatsApp API",
    "Vercel",
    "GitHub Actions",
    "Playwright",
  ];
  return (
    <section className={`${wrap} py-24`}>
      <SectionLabel n="05">Con qué lo construyo</SectionLabel>
      <ul className="flex flex-wrap gap-2.5">
        {items.map((t) => (
          <li key={t} className="rounded-full border border-line px-4 py-2 text-[15px]">
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Contacto ---------- */
export function Contact() {
  return (
    <section id="contacto" className="bg-signal text-ink">
      <div className={`${wrap} py-28`}>
        <p className="font-mono text-[12px] tracking-wide uppercase">06 · Hablemos</p>
        <h2 className="mt-8 font-serif text-[clamp(3rem,9vw,8.5rem)] leading-[0.9] tracking-[-0.02em]">
          ¿Tu negocio <em>es el siguiente?</em>
        </h2>
        <div className="mt-14 flex flex-wrap gap-3">
          <a
            href={waLink("Hola Piers, quiero una web o sistema para mi negocio.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-14 items-center rounded-full bg-ink px-7 text-[16px] font-medium text-paper transition-transform hover:-translate-y-0.5"
          >
            WhatsApp: respuesta en el día
          </a>
          <a
            href={site.calendar}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-14 items-center rounded-full border border-ink/40 px-7 text-[16px] font-medium hover:border-ink"
          >
            Agendar 30 min
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-10 text-[13px] text-ink-2`}>
      <span>
        © 2026 {site.brand} · {site.owner} · {site.city}
      </span>
      <span className="flex gap-6">
        <a href={site.github} className="hover:text-ink">
          GitHub
        </a>
        <Link href="/card" className="hover:text-ink">
          Tarjeta
        </Link>
        <a href={`mailto:${site.email}`} className="hover:text-ink">
          {site.email}
        </a>
      </span>
    </footer>
  );
}

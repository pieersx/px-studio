import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { demos, paquetes, soles } from "@/lib/catalog";
import { site, waLink } from "@/lib/site";

function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="mb-10 flex items-baseline gap-4 border-t border-line pt-5 font-mono text-[12px] tracking-wide text-ink-2 uppercase">
      <span className="text-signal">{n}</span>
      <span>{children}</span>
    </div>
  );
}

const wrap = "mx-auto max-w-[1280px] px-5 md:px-10";

/* ---------- Cinta de rubros ---------- */
export function Marquee() {
  const items = ["Brosterías", "Barberías", "Discotecas", "Restaurantes", "Gimnasios", "Clínicas", "Tiendas", "Hoteles"];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-line bg-ink py-5 text-paper" aria-label="Rubros">
      <div className="marquee flex w-max gap-10 font-serif text-[clamp(1.6rem,3vw,2.6rem)] italic">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t}
            <span className="size-2 rounded-full bg-signal" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Catálogo de demos ---------- */
export function Work() {
  return (
    <section id="trabajo" className={`${wrap} py-28`}>
      <SectionLabel n="01">Catálogo por rubro</SectionLabel>
      <div className="mb-14 grid gap-6 md:grid-cols-2 md:items-end">
        <h2 className="font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
          Prueba tu sistema <em className="text-ink-2">antes de pagarlo.</em>
        </h2>
        <p className="max-w-md text-[16px] leading-relaxed text-ink-2 md:justify-self-end">
          Cada demo es una base real que adapto a tu marca, tu carta y tus horarios. Ábrela en tu
          celular: así la verán tus clientes.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {demos.map((d, i) => (
          <Reveal key={d.slug} delay={i * 0.08}>
            <Link
              href={`/demos/${d.slug}`}
              className="group block overflow-hidden rounded-[22px] border border-line bg-paper-2/40 transition-colors hover:border-ink/40"
            >
              <div
                className="relative aspect-[4/3.4] overflow-hidden p-6"
                style={{ background: d.bg, color: d.fg }}
              >
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] opacity-70">
                  <span>{d.rubro}</span>
                  <span>demo</span>
                </div>
                <div className="mt-12 text-[34px] leading-[0.95] font-semibold tracking-tight transition-transform duration-500 ease-out group-hover:-translate-y-1">
                  {d.nombre}
                </div>
                <div className="absolute inset-x-6 bottom-6 space-y-2">
                  {d.funciones.slice(0, 3).map((f, j) => (
                    <div
                      key={f}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] transition-transform duration-500 ease-out group-hover:translate-x-1"
                      style={{
                        background: j === 0 ? d.accent : "color-mix(in srgb, currentColor 8%, transparent)",
                        color: j === 0 ? d.bg : d.fg,
                        transitionDelay: `${j * 40}ms`,
                      }}
                    >
                      {f}
                      <ArrowUpRight className="size-3.5 opacity-60" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-start justify-between gap-4 p-6">
                <div>
                  <p className="text-[15px] leading-snug text-ink-2">{d.resumen}</p>
                  <p className="mt-4 font-mono text-[12px] text-ink-2 uppercase">
                    Paquete {d.paquete} · desde {soles(d.desde)} · {d.semanas}
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-ink group-hover:text-paper">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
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
    ["Antes", "Listas en papel, cupos contados a mano y reservas de box por chat."],
    ["Ahora", "Entradas QR personales con cupo y hora límite, plano de boxes y adelanto por Yape."],
    ["Para el equipo", "Escáner en la puerta, panel en vivo para el dueño y panel para promotores."],
  ];
  return (
    <section className="bg-ink py-28 text-paper">
      <div className={wrap}>
        <div className="mb-10 flex items-baseline gap-4 border-t border-paper/15 pt-5 font-mono text-[12px] tracking-wide text-paper/60 uppercase">
          <span className="text-signal">02</span>
          <span>Caso en curso · Discoteca en Lima</span>
        </div>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
              De la lista en papel a la <em className="text-signal">puerta con QR.</em>
            </h2>
            <p className="mt-8 max-w-md text-[16px] leading-relaxed text-paper/65">
              Sistema de entradas, reservas y listas para un lounge de 600 personas. Diseño aprobado
              por pantallas antes de programar; base de datos, pruebas y despliegue automático desde el
              día uno.
            </p>
          </Reveal>
          <div className="divide-y divide-paper/15 border-y border-paper/15">
            {rows.map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.08}>
                <div className="grid gap-2 py-7 md:grid-cols-[160px_1fr]">
                  <span className="font-mono text-[12px] tracking-wide text-paper/50 uppercase">{k}</span>
                  <span className="text-[19px] leading-snug">{v}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Paquetes ---------- */
export function Services() {
  return (
    <section id="servicios" className={`${wrap} py-28`}>
      <SectionLabel n="03">Servicios y precios</SectionLabel>
      <h2 className="mb-14 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
        Precio cerrado, <em className="text-ink-2">sin sorpresas.</em>
      </h2>
      <div className="grid gap-5 lg:grid-cols-3">
        {paquetes.map((p, i) => {
          const featured = p.nombre === "Pro";
          return (
            <Reveal key={p.nombre} delay={i * 0.08}>
              <article
                className={`flex h-full flex-col rounded-[22px] border p-7 ${
                  featured ? "border-ink bg-ink text-paper" : "border-line"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[22px] font-medium tracking-tight">{p.nombre}</h3>
                  {featured && (
                    <span className="rounded-full bg-signal px-2.5 py-1 font-mono text-[11px] text-ink uppercase">
                      El más pedido
                    </span>
                  )}
                </div>
                <p className={`mt-2 text-[14px] ${featured ? "text-paper/65" : "text-ink-2"}`}>{p.para}</p>
                <p className="mt-8 font-serif text-[44px] leading-none tracking-tight">{p.rango}</p>
                <p className={`mt-2 font-mono text-[12px] uppercase ${featured ? "text-paper/55" : "text-ink-2"}`}>
                  Entrega en {p.semanas}
                </p>
                <ul className="mt-8 space-y-3 text-[15px]">
                  {p.incluye.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className={`mt-0.5 size-4 shrink-0 ${featured ? "text-signal" : "text-ink-2"}`} />
                      {x}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink(`Hola Piers, me interesa el paquete ${p.nombre}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-auto inline-flex justify-center rounded-full px-5 py-3 pt-3 text-[14px] font-medium ${
                    featured ? "mt-10 bg-paper text-ink" : "mt-10 border border-ink/20 hover:border-ink"
                  }`}
                >
                  Pedir propuesta
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-ink-2">
        Mantenimiento opcional desde S/ 150 al mes: hosting, dominio, copias de seguridad y cambios
        pequeños. Pagas 50% al iniciar, 30% al aprobar el diseño y 20% al publicar.
      </p>
    </section>
  );
}

/* ---------- Proceso ---------- */
export function Process() {
  // Las mismas 6 Fases de docs/negocio/proceso.md (ver GLOSSARY.md).
  const steps = [
    ["1–3 días", "Contacto", "Una llamada de 30 minutos. Me cuentas cómo vendes hoy y qué te quita tiempo.", "Resumen de lo que entendí"],
    ["2 días", "Propuesta", "Alcance, precio, fechas y pagos por escrito, con una demo parecida a lo tuyo.", "Propuesta para aceptar"],
    ["Semana 1", "Diseño", "Te muestro las pantallas reales en tu celular antes de escribir código.", "Prototipo navegable para aprobar"],
    ["Semanas 2–4", "Desarrollo", "Cada viernes te envío un enlace con el avance y un video corto.", "Enlace de prueba que se actualiza"],
    ["Última semana", "Lanzamiento", "Probamos con pedidos o reservas reales y publicamos en tu dominio.", "Sistema en línea + capacitación"],
    ["Después", "Soporte", "30 días de ajustes incluidos. Luego, mantenimiento si lo necesitas.", "Reporte mensual de visitas y ventas"],
  ];
  return (
    <section id="proceso" className="bg-paper-2/60 py-28">
      <div className={wrap}>
        <SectionLabel n="04">Cómo trabajamos</SectionLabel>
        <h2 className="mb-16 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95] tracking-tight">
          Ves avances cada semana, <em className="text-ink-2">no al final.</em>
        </h2>
        <ol className="relative grid gap-0 border-l border-line md:border-l-0 md:border-t md:grid-cols-3 lg:grid-cols-6">
          {steps.map(([when, title, body, out], i) => (
            <Reveal key={title} delay={i * 0.07}>
              <li className="relative h-full py-8 pl-8 md:pr-6 md:pl-0">
                <span className="absolute top-9 -left-[5px] size-2.5 rounded-full bg-signal md:-top-[5px] md:left-0" />
                <p className="font-mono text-[12px] text-ink-2 uppercase">{when}</p>
                <h3 className="mt-3 text-[20px] font-medium tracking-tight">{title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{body}</p>
                <p className="mt-5 border-t border-line pt-3 text-[13px]">
                  <span className="text-ink-2">Recibes: </span>
                  {out}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Stack ---------- */
export function Stack() {
  const groups = [
    ["Interfaz", "Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · Motion · GSAP"],
    ["Diseño", "Figma · prototipos navegables · design tokens · accesibilidad WCAG AA"],
    ["Datos", "Supabase (PostgreSQL) · autenticación · almacenamiento · tiempo real"],
    ["Pagos y avisos", "Yape · Plin · Mercado Pago · Culqi · WhatsApp Business"],
    ["Operación", "Vercel · GitHub Actions · pruebas automáticas · copias de seguridad · analítica"],
  ];
  return (
    <section className={`${wrap} py-28`}>
      <SectionLabel n="05">Con qué lo construyo</SectionLabel>
      <div className="divide-y divide-line border-y border-line">
        {groups.map(([k, v]) => (
          <div key={k} className="grid gap-2 py-6 md:grid-cols-[220px_1fr] md:items-baseline">
            <span className="font-serif text-[26px] italic">{k}</span>
            <span className="text-[16px] text-ink-2">{v}</span>
          </div>
        ))}
      </div>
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
            className="rounded-full bg-ink px-7 py-4 text-[16px] font-medium text-paper transition-transform hover:-translate-y-0.5"
          >
            WhatsApp: respuesta en el día
          </a>
          <a
            href={site.calendar}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-ink/30 px-7 py-4 text-[16px] font-medium hover:border-ink"
          >
            Agendar llamada de 30 min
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
        <a href={site.github} className="hover:text-ink">GitHub</a>
        <a href={site.instagram} className="hover:text-ink">Instagram</a>
        <Link href="/card" className="hover:text-ink">Tarjeta</Link>
        <a href={`mailto:${site.email}`} className="hover:text-ink">{site.email}</a>
      </span>
    </footer>
  );
}

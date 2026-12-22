import Image from "next/image";
import { MapPin, MessageCircle } from "lucide-react";
import { DemoCredits } from "@/components/demos/demo-bar";
import { waLink } from "@/lib/site";
import { local } from "./data";
import { LogoOrbita } from "./logo";

const BOTON =
  "inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 text-[16px] font-semibold transition-colors hover:bg-white/10";

// Pie con lo que alguien busca antes de salir de casa (decisión 142): dónde queda, a qué hora abre y qué piden en la puerta.
export function Pie() {
  return (
    <footer id="local" className="relative isolate mt-24 scroll-mt-32 overflow-hidden lg:mt-32" aria-labelledby="titulo-local">
      {/* La foto llega hasta el titular y se funde con el negro: los datos se leen sobre fondo liso. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[440px] lg:h-[760px]" aria-hidden>
        <Image
          src="/demos/discoteca/pie-luces.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 100vw, 800px"
          className="object-cover object-top"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, #000 0%, transparent 22%, transparent 52%, #000 100%)" }}
        />
      </div>
      <div className="mx-auto max-w-[1440px] px-5 pt-64 lg:px-10 lg:pt-[430px]">
        <h2 id="titulo-local" className="font-display text-[clamp(3.25rem,10vw,9.5rem)] leading-[0.88] text-balance">
          NOS VEMOS EN LA PISTA
        </h2>
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1.3fr_1fr_1.2fr] lg:gap-16">
          <section aria-labelledby="pie-llegar">
            <h3 id="pie-llegar" className="font-display text-[30px] leading-none">
              CÓMO LLEGAR
            </h3>
            <address className="mt-4 text-[19px] leading-relaxed not-italic">
              {local.direccion}
              <br />
              {local.referencia}
            </address>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={local.mapa} target="_blank" rel="noreferrer" className={BOTON}>
                <MapPin className="size-4" aria-hidden /> Ver en el mapa
              </a>
              <a
                href={waLink("Hola Piers, te escribo desde la demo de la discoteca Órbita.")}
                target="_blank"
                rel="noreferrer"
                className={BOTON}
              >
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
            </div>
          </section>
          <section aria-labelledby="pie-horario">
            <h3 id="pie-horario" className="font-display text-[30px] leading-none">
              HORARIO
            </h3>
            <dl className="mt-4 text-[17px] leading-relaxed">
              {local.horario.map((h) => (
                <div key={h.dia} className="py-1.5">
                  <dt className="text-white/75">{h.dia}</dt>
                  <dd className="font-semibold">{h.horas}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="pie-ingreso">
            <h3 id="pie-ingreso" className="font-display text-[30px] leading-none">
              PARA ENTRAR
            </h3>
            <ul className="mt-4 divide-y divide-white/20 text-[17px] leading-snug">
              {local.ingreso.map((x) => (
                <li key={x} className="py-3 first:pt-0">
                  {x}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/20 pt-6 text-[15px] text-white/80">
          <LogoOrbita />
          <p>Instagram: {local.instagram}</p>
          <p>Pagas con Yape o tarjeta</p>
        </div>
        <p className="mt-6 text-center text-[13px] text-white/70">
          Órbita es un local inventado. La dirección y el Instagram son de ejemplo, y el botón de WhatsApp abre el chat de PX Studio.
        </p>
        <DemoCredits dark />
      </div>
    </footer>
  );
}

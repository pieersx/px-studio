import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import type { ReactNode } from "react";
import { demos, soles, type Demo } from "@/lib/catalog";
import { site } from "@/lib/site";
import { letraDe, pesoDe } from "./letra-de";

const ancho = "mx-auto w-full max-w-[1440px] px-5 md:px-10";
const demoDe = (slug: Demo["slug"]) => demos.find((d) => d.slug === slug)!;
const donLucho = demoDe("brosteria");
const navaja = demoDe("barberia");
const orbita = demoDe("discoteca");

/** Nombre, qué hace y por dónde entrar. Lo que cambia de una Demo a otra es el escenario, no estos datos. */
async function Ficha({ demo, boton, qr, className = "" }: { demo: Demo; boton: string; qr: string; className?: string }) {
  const codigo = await QRCode.toString(`${site.url}/demos/${demo.slug}`, {
    type: "svg",
    margin: 0,
    color: { dark: qr, light: "#00000000" },
  });
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-12 gap-y-8 ${className}`}>
      <div className="max-w-[34rem]">
        <p className="text-[clamp(1.25rem,1.9vw,1.7rem)] leading-snug font-medium text-balance">{demo.resumen}</p>
        <p className="mt-3 text-[16px] opacity-80">
          Una así, desde <strong className="font-semibold">{soles(demo.desde)}</strong>, lista en {demo.semanas}.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link
            href={`/demos/${demo.slug}`}
            className={`inline-flex min-h-14 items-center gap-3 rounded-full px-7 text-[17px] font-semibold transition-transform hover:-translate-y-0.5 ${boton}`}
          >
            Probar {demo.nombre} <ArrowRight className="size-5" aria-hidden />
          </Link>
          <Link
            href={`/demos/${demo.slug}/dueno`}
            aria-label={`Ver ${demo.nombre} como dueño`}
            className="inline-flex min-h-11 items-center text-[17px] font-medium underline decoration-2 underline-offset-[6px]"
          >
            Ver como dueño
          </Link>
        </div>
      </div>
      <div className="hidden items-end gap-4 lg:flex">
        <p className="max-w-[9ch] text-right text-[15px] leading-tight font-medium">Ábrela en tu celular</p>
        <div
          className="size-24 [&_svg]:size-full"
          role="img"
          aria-label={`Código QR de la demo ${demo.nombre}`}
          dangerouslySetInnerHTML={{ __html: codigo }}
        />
      </div>
    </div>
  );
}

function Nombre({ demo, className, children }: { demo: Demo; className: string; children?: ReactNode }) {
  return (
    <h3 className={`font-display leading-[0.86] tracking-[-0.015em] ${pesoDe[demo.slug]} ${className}`} style={letraDe(demo.slug)}>
      {children ?? demo.nombre}
    </h3>
  );
}

const cortes = [
  ["taper", "50% 30%"],
  ["buzz", "50% 40%"],
  ["mullet", "50% 25%"],
  ["diseno", "50% 40%"],
  ["burst", "50% 30%"],
];

// Los flyers en abanico: posición, giro y orden de cada uno.
const flyers = [
  ["arte-salsa", "left-[2%] top-[13%] -rotate-[11deg] z-10"],
  ["arte-perreo", "left-[23%] top-[4%] -rotate-[4deg] z-20"],
  ["arte-neon", "left-[45%] top-[5%] rotate-[4deg] z-30"],
  ["arte-anio", "left-[66%] top-[14%] rotate-[11deg] z-20"],
];

/** Las tres Demos, cada una en su propio mundo. En PC, cada una se queda quieta y la siguiente la cubre. */
export function Trabajo() {
  return (
    <section id="demos" aria-labelledby="titulo-demos" className="scroll-mt-14">
      <div className={`${ancho} py-16 md:py-24`}>
        <h2 id="titulo-demos" className="rotulo text-[clamp(2.6rem,7.4vw,7.2rem)]">
          Pruébala antes de pagarla.
        </h2>
      </div>

      {/* Don Lucho: la foto lo llena todo */}
      <article className="panel relative flex flex-col justify-end overflow-hidden bg-[#170D07] text-[#FFF1D6]">
        <div className="relative h-[92vw] max-h-[560px] w-full lg:absolute lg:inset-0 lg:h-full lg:max-h-none">
          <Image
            src="/demos/brosteria/salsa.webp"
            alt="Salsa cayendo sobre pollo broaster recién frito"
            fill
            sizes="100vw"
            quality={75}
            className="object-cover object-[50%_60%] lg:object-[50%_66%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,#170D07)] lg:bg-[linear-gradient(180deg,transparent_20%,#170D07CC_68%,#170D07)]"
          />
        </div>
        <div className={`${ancho} relative -mt-24 pb-14 lg:mt-0 lg:pb-16`}>
          <Nombre demo={donLucho} className="text-[clamp(4.6rem,min(17.5vw,34svh),17rem)]" />
          <Ficha demo={donLucho} boton="bg-[#FFB81C] text-[#170D07]" qr="#FFF1D6" className="mt-7 lg:mt-10" />
        </div>
      </article>

      {/* Navaja & Co.: una fila de cortes, como el muestrario de la pared */}
      <article className="panel relative flex flex-col overflow-hidden bg-[#0E2B25] text-[#F0F3EE]">
        <ul className="muestrario flex min-h-[78vw] flex-1 gap-1.5 md:min-h-[420px] lg:min-h-[260px]" aria-hidden>
          {cortes.map(([foto, donde], i) => (
            <li key={foto} className={`relative flex-1 overflow-hidden ${i > 2 ? "hidden md:block" : ""}`}>
              <Image
                src={`/demos/barberia/${foto}.webp`}
                alt=""
                fill
                sizes="(min-width: 768px) 30vw, 40vw"
                className="object-cover"
                style={{ objectPosition: donde }}
              />
            </li>
          ))}
        </ul>
        <div className={`${ancho} pt-8 pb-14 lg:pt-8 lg:pb-10`}>
          <Nombre demo={navaja} className="text-[clamp(5.4rem,min(17vw,24svh),16rem)]" />
          <Ficha demo={navaja} boton="bg-[#F2B632] text-[#10201C]" qr="#F0F3EE" className="mt-6 lg:mt-8" />
        </div>
      </article>

      {/* Órbita: los flyers pegados uno encima de otro */}
      <article className="panel relative flex flex-col overflow-hidden bg-black text-white">
        <div
          className="relative mx-auto mt-10 aspect-[10/6.4] w-[112%] max-w-[1180px] flex-1 -translate-x-[5.4%] md:w-full md:translate-x-0 lg:aspect-auto lg:min-h-[300px]"
          aria-hidden
        >
          {flyers.map(([arte, donde]) => (
            <div
              key={arte}
              className={`absolute aspect-[4/5] w-[31%] overflow-hidden rounded-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-out hover:-translate-y-4 ${donde}`}
            >
              <Image
                src={`/demos/discoteca/${arte}.webp`}
                alt=""
                fill
                sizes="(min-width: 1024px) 370px, 36vw"
                className="object-cover object-top"
              />
            </div>
          ))}
        </div>
        <div className={`${ancho} relative z-40 -mt-6 bg-[linear-gradient(180deg,transparent,#000_22%)] pt-10 pb-14 lg:-mt-24 lg:pb-16`}>
          <Nombre demo={orbita} className="text-[clamp(6.4rem,min(22vw,30svh),19rem)]" />
          <Ficha demo={orbita} boton="bg-[#FF2E93] text-black" qr="#FFFFFF" className="mt-6 lg:mt-8" />
        </div>
      </article>
    </section>
  );
}

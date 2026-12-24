"use client";

import Image from "next/image";
import { useState } from "react";
import { demos, type Demo } from "@/lib/catalog";
import { waLink } from "@/lib/site";
import { letraDe, pesoDe } from "./letra-de";
import { useRubro } from "./rubro";

// El cierre: el dueño escribe el nombre de su negocio y lo ve puesto en una app de su Rubro (decisión 147).
const vistas: Record<Demo["slug"], { foto: string; donde: string; accion: string; velo: string; frase: string }> = {
  brosteria: {
    foto: "/demos/brosteria/portada.webp",
    donde: "56% 50%",
    accion: "Pedir ahora",
    velo: "#170D07",
    frase: "Pide y te llega caliente.",
  },
  barberia: {
    foto: "/demos/barberia/portada.webp",
    donde: "62% 40%",
    accion: "Reservar mi silla",
    velo: "#0E2B25",
    frase: "Elige tu corte y tu hora.",
  },
  discoteca: {
    foto: "/demos/discoteca/pista-cantando.webp",
    donde: "50% 40%",
    accion: "Comprar Entrada",
    velo: "#000000",
    frase: "Este sábado, en la pista.",
  },
};
const LARGO = 24;

export function TuDemo() {
  const [nombre, setNombre] = useState("");
  const { demo, elegir } = useRubro();
  // Quien tiene otro negocio lo dice en el mensaje; la app de muestra se queda con el último Rubro.
  const [otro, setOtro] = useState(false);
  const v = vistas[demo.slug];
  const limpio = nombre.trim();
  const visible = limpio || "Tu negocio";
  // Un nombre largo se achica para que la palabra más larga quepa en el celular.
  const larga = Math.max(...visible.split(/\s+/).map((p) => p.length), 6);
  const letra = { brosteria: 0.68, barberia: 0.42, discoteca: 0.5 }[demo.slug];
  const tamano = Math.min(21, 84 / (larga * letra));

  const mensaje = `Hola Piers, quiero mi demo gratis. Mi negocio es ${otro ? "de otro rubro" : `una ${demo.negocio}`}${limpio ? ` y se llama ${limpio}` : ""}.`;

  return (
    <section id="tu-demo" aria-labelledby="titulo-tu-demo" className="scroll-mt-14 overflow-hidden bg-signal text-ink">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-20 md:px-10 md:pt-28 lg:grid-cols-[7fr_5fr] lg:gap-20">
        <div className="lg:pb-28">
          <h2 id="titulo-tu-demo" className="rotulo text-[clamp(2.8rem,7.4vw,7.2rem)]">
            Ponle tu nombre.
          </h2>
          <label className="mt-10 block text-[18px] font-medium md:mt-14">
            ¿Cómo se llama tu negocio?
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value.slice(0, LARGO))}
              maxLength={LARGO}
              autoComplete="organization"
              placeholder="Escríbelo aquí"
              className="mt-2 block w-full border-b-4 border-ink bg-transparent pt-1 pb-3 text-[clamp(1.8rem,3.6vw,3.2rem)] font-semibold tracking-tight outline-none placeholder:text-ink/65 focus-visible:bg-ink/10"
            />
          </label>
          <div role="group" aria-label="Tipo de negocio" className="mt-8 flex flex-wrap gap-2">
            {demos.map((d) => (
              <button
                key={d.slug}
                type="button"
                aria-pressed={!otro && d === demo}
                onClick={() => {
                  setOtro(false);
                  elegir(d.slug);
                }}
                className={`min-h-12 rounded-full border-2 border-ink px-5 text-[16px] font-semibold transition-colors first-letter:uppercase ${!otro && d === demo ? "bg-ink text-paper" : ""}`}
              >
                {d.negocio}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={otro}
              onClick={() => setOtro(true)}
              className={`min-h-12 rounded-full border-2 border-ink px-5 text-[16px] font-semibold transition-colors ${otro ? "bg-ink text-paper" : ""}`}
            >
              Otro
            </button>
          </div>
          <a
            href={waLink(mensaje)}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex min-h-16 w-full items-center justify-center rounded-full bg-ink px-9 text-[19px] font-semibold text-paper transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            Quiero mi demo gratis
          </a>
          <p className="mt-4 text-[16px] font-medium">Se abre WhatsApp con tu mensaje listo.</p>
        </div>

        {/* La app con su nombre, asomada desde abajo */}
        <div className="mx-auto -mb-16 w-[min(100%,350px)] self-end lg:-mb-24" aria-hidden>
          <div className="relative aspect-[390/800] rounded-[14%/6.8%] bg-[#0b0b0b] p-[2.8%] shadow-[0_40px_80px_-20px_rgba(17,17,16,0.65)]">
            <div
              className="@container relative flex size-full flex-col overflow-hidden rounded-[12%/5.8%]"
              style={{ background: v.velo, color: "#fff" }}
              data-sin-chequeo
            >
              <div className="absolute inset-x-0 top-0 h-[66%]">
                <Image key={v.foto} src={v.foto} alt="" fill sizes="480px" className="object-cover" style={{ objectPosition: v.donde }} />
              </div>
              <span
                className="absolute inset-0"
                style={{ background: `linear-gradient(180deg, ${v.velo}AA, transparent 22%, transparent 34%, ${v.velo} 65%)` }}
              />
              <div className="relative mt-[104cqw] px-[7cqw]">
                <p
                  className={`font-display leading-[0.92] [overflow-wrap:anywhere] ${pesoDe[demo.slug]}`}
                  style={{ ...letraDe(demo.slug), fontSize: `${tamano}cqw` }}
                  data-testid="nombre-en-la-demo"
                >
                  {visible}
                </p>
                <p className="mt-[4cqw] text-[16px]">{v.frase}</p>
                <span
                  className="mt-[5cqw] flex min-h-12 items-center justify-center rounded-full text-[16px] font-semibold"
                  style={{
                    background: demo.slug === "barberia" ? "#F2B632" : demo.color.fondo,
                    color: demo.slug === "discoteca" ? "#000" : "#170D07",
                  }}
                >
                  {v.accion}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

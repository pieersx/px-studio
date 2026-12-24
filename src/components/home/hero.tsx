"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { flushSync } from "react-dom";
import { type CSSProperties, type MouseEvent } from "react";
import { demos, type Demo } from "@/lib/catalog";
import { Celulares } from "./celulares";
import "./hero.css";
import { letraDe, pesoDe } from "./letra-de";
import { useRubro } from "./rubro";

// «El estudio se calla y habla tu negocio» (decisión 145): al tocar un Rubro, la portada toma su color, su letra y su Demo.
export function Hero() {
  const { demo, elegir: cambiar } = useRubro();

  function elegir(slug: Demo["slug"], e: MouseEvent) {
    if (slug === demo.slug) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || quieto) return cambiar(slug);
    // El color sale del botón que se tocó y cubre la pantalla.
    const r = e.currentTarget.getBoundingClientRect();
    const raiz = document.documentElement.style;
    raiz.setProperty("--ola-x", `${r.left + r.width / 2}px`);
    raiz.setProperty("--ola-y", `${r.top + r.height / 2}px`);
    const ola = document.startViewTransition(() => flushSync(() => cambiar(slug)));
    // Mientras crece, el navegador no entrega los toques a la página: el toque la corta y llega a su botón.
    const tocar = (t: globalThis.MouseEvent) => {
      if (t.target !== document.documentElement) return;
      ola.skipTransition();
      document.elementFromPoint(t.clientX, t.clientY)?.closest<HTMLElement>("a, button")?.click();
    };
    window.addEventListener("click", tocar);
    ola.finished.finally(() => window.removeEventListener("click", tocar));
  }

  return (
    <section
      className="hero relative overflow-hidden"
      data-rubro={demo.slug}
      style={
        {
          background: demo.color.fondo,
          color: demo.color.tinta,
          "--boton": demo.color.boton,
          "--boton-tinta": demo.color.botonTinta,
          ...letraDe(demo.slug),
        } as CSSProperties
      }
    >
      <div className="mx-auto grid max-w-[1440px] px-5 md:px-10 lg:min-h-[min(calc(100svh-56px),940px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto_1fr]">
        <h1 className="contents">
          <span className={`hero-palabra z-10 col-span-full pt-6 font-display lg:pt-9 ${pesoDe[demo.slug]}`}>
            Tu <span className="inline-block">{demo.negocio}</span>
          </span>{" "}
          <span className="rotulo mt-2 text-[clamp(1.9rem,3.5vw,3.4rem)] lg:mt-6">vende mientras tú atiendes.</span>
        </h1>

        <div className="mt-6 lg:col-start-1 lg:row-start-3 lg:mt-12 lg:pb-14">
          <p id="que-negocio" className="text-[17px] font-medium">
            ¿Qué negocio tienes?
          </p>
          <div role="group" aria-labelledby="que-negocio" className="mt-3 flex flex-wrap gap-2">
            {demos.map((d) => (
              <button
                key={d.slug}
                type="button"
                aria-pressed={d === demo}
                onClick={(e) => elegir(d.slug, e)}
                className="min-h-12 rounded-full border-2 border-current px-4 text-[16px] font-semibold transition-colors first-letter:uppercase sm:px-5"
                style={d === demo ? { background: demo.color.tinta, color: demo.color.fondo, borderColor: demo.color.tinta } : undefined}
              >
                {d.negocio}
              </button>
            ))}
          </div>
          <Link
            href={`/demos/${demo.slug}`}
            className="mt-6 flex min-h-15 items-center justify-center gap-3 rounded-full bg-(--boton) px-8 text-[18px] font-semibold text-(--boton-tinta) transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Probar la demo <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>

        <div className="-mx-5 mt-2 h-[min(96vw,460px)] md:mx-0 md:h-[600px] lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:-mt-12 lg:h-auto lg:min-h-[560px]">
          <Celulares demo={demo} />
        </div>
      </div>
    </section>
  );
}

import { MessageCircle } from "lucide-react";
import { DemoCredits } from "@/components/demos/demo-bar";
import { waLink } from "@/lib/site";
import { C, titulo } from "./data";

// Lo que alguien busca antes de pedir o de ir: dónde queda, hasta qué hora y con qué se paga.
const datos = [
  ["Dónde", "Av. La Fritura 198, Pueblo Libre"],
  ["Cuándo", "Todos los días, de 12:00 a 23:00"],
  ["Pagas con", "Yape, tarjeta o efectivo"],
];

export function Pie() {
  return (
    <footer className="mx-auto max-w-[1360px] px-5 pt-14 pb-28 md:px-10 md:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <p className={`${titulo} text-[clamp(4rem,13vw,12rem)] leading-[0.86]`}>Don Lucho</p>
        <a
          href={waLink("Hola Piers, te escribo desde la demo de la pollería Don Lucho.")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-14 items-center gap-2.5 rounded-full border-2 px-7 text-[18px] font-semibold transition-colors hover:bg-white/10"
          style={{ borderColor: C.masa }}
        >
          <MessageCircle className="size-5" aria-hidden /> Escríbenos
        </a>
      </div>
      <dl className="mt-10 grid gap-6 text-[18px] md:mt-14 md:grid-cols-3">
        {datos.map(([k, v]) => (
          <div key={k} className="border-t-2 pt-4" style={{ borderColor: `${C.masa}33` }}>
            <dt style={{ color: C.arena }}>{k}</dt>
            <dd className="mt-1 font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-12 text-center text-[13px]" style={{ color: C.arena }}>
        Don Lucho es un local inventado y su dirección no existe. El botón de WhatsApp abre el chat de PX Studio.
      </p>
      <DemoCredits dark />
    </footer>
  );
}

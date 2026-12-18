import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { waLink } from "@/lib/site";

// Franja superior que aparece en todas las demos: deja claro que es una muestra
// y lleva al cliente a pedir la suya.
export function DemoBar({ rubro }: { rubro: string }) {
  return (
    <div className="sticky top-0 z-[70] flex h-10 items-center justify-between gap-3 bg-[#141310] px-4 font-sans text-[12px] text-[#f3efe6]">
      <Link href="/#trabajo" className="flex items-center gap-1.5 opacity-80 hover:opacity-100">
        <ArrowLeft className="size-3.5" /> PX Studio
      </Link>
      <span className="hidden opacity-60 sm:block">Demo · {rubro} · datos de ejemplo</span>
      <a
        href={waLink(`Hola Piers, vi la demo de ${rubro} y quiero una para mi negocio.`)}
        target="_blank"
        rel="noreferrer"
        className="rounded-full bg-[#ff4a1c] px-3 py-1 font-medium text-[#141310]"
      >
        Quiero uno así
      </a>
    </div>
  );
}

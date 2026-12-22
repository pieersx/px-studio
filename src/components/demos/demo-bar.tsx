import Link from "next/link";
import { ArrowLeft, LayoutDashboard, Smartphone } from "lucide-react";
import { waLink } from "@/lib/site";

// Franja superior de todas las Demos: deja claro que es una muestra, alterna entre la vista
// del Usuario final y la Vista del dueño, y lleva al Prospecto a pedir la suya.
export function DemoBar({ rubro, slug, vista }: { rubro: string; slug: string; vista: "cliente" | "dueno" | "puerta" }) {
  const otra =
    vista === "dueno"
      ? { href: `/demos/${slug}`, label: "Vista del cliente", Icon: Smartphone }
      : { href: `/demos/${slug}/dueno`, label: "Vista del dueño", Icon: LayoutDashboard };
  return (
    // `data-fuera-44px`: esta franja es de PX Studio, no de la Demo; el revisor de 44 px (e2e/botones.spec.ts) no la mide.
    <div
      data-fuera-44px
      className="sticky top-0 z-[70] flex h-12 items-center justify-between gap-2 bg-[#141310] px-3 font-sans text-[13px] text-[#f3efe6] sm:px-4"
    >
      <Link
        href="/#trabajo"
        aria-label="Volver a PX Studio"
        className="flex min-h-11 items-center gap-1.5 px-1 opacity-85 hover:opacity-100"
      >
        <ArrowLeft className="size-4" aria-hidden />{" "}
        <span className="hidden sm:inline" aria-hidden>
          PX Studio
        </span>
      </Link>
      <Link
        href={otra.href}
        target={vista === "cliente" ? "_blank" : undefined}
        className="flex min-h-9 items-center gap-1.5 rounded-full border border-white/25 px-3 hover:border-white/60"
      >
        <otra.Icon className="size-3.5" aria-hidden /> {otra.label}
      </Link>
      <a
        href={waLink(`Hola Piers, vi la demo de ${rubro} y quiero una para mi negocio.`)}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-9 items-center rounded-full bg-[#ff4a1c] px-3 font-semibold text-[#141310]"
      >
        Quiero uno así
      </a>
    </div>
  );
}

export function DemoCredits({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`px-5 py-8 text-center text-[12px] ${dark ? "text-white/60" : "text-black/60"}`}>
      Demo de PX Studio con datos de ejemplo. Fotos de Unsplash y Creative Commons:{" "}
      <a
        className="underline underline-offset-2"
        href="https://github.com/pieersx/px-studio/blob/main/CREDITOS.md"
        target="_blank"
        rel="noreferrer"
      >
        ver créditos
      </a>
      .
    </p>
  );
}

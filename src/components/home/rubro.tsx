"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { demos, type Demo } from "@/lib/catalog";

type Slug = Demo["slug"];
const Contexto = createContext<{ demo: Demo; elegir: (slug: Slug) => void } | null>(null);

/** El Rubro que tocó el dueño, uno solo para toda la portada: «Ponle tu nombre» recuerda lo que eligió arriba. */
export function RubroElegido({ children }: { children: ReactNode }) {
  const [slug, elegir] = useState<Slug>("brosteria");
  const valor = useMemo(() => ({ demo: demos.find((d) => d.slug === slug)!, elegir }), [slug]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useRubro() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useRubro va dentro de <RubroElegido>");
  return c;
}

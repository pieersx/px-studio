import type { CSSProperties } from "react";
import type { Demo } from "@/lib/catalog";

/** Dentro de este elemento, `font-display` es la letra de esa Demo. */
export const letraDe = (slug: Demo["slug"]) => ({ "--font-display-demo": `var(--letra-${slug})` }) as CSSProperties;

/** Cada letra tiene otro ancho y otro peso: así las tres llenan el mismo espacio. */
export const pesoDe = { brosteria: "font-normal", barberia: "font-extrabold", discoteca: "font-normal uppercase" } satisfies Record<
  Demo["slug"],
  string
>;

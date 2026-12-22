/** Desliza la página hasta esa sección; con movimiento reducido salta sin animación. */
export function irA(id: string) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
}

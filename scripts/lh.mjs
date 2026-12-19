// Lighthouse en celular, 3 corridas, con lo necesario para encontrar la causa de un LCP lento.
// Uso: bun run lh [url]   (por defecto http://localhost:3000/demos/discoteca; el servidor debe estar corriendo)
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/demos/discoteca";

// Sin servidor, Lighthouse solo dice "Chrome prevented page load with an interstitial": se avisa antes, claro.
try {
  await fetch(url);
} catch {
  console.error(
    `No hay servidor en ${url}. Mide el build, no next dev: bun run build && bun run start (en otra terminal) y vuelve a correr bun run lh.`,
  );
  process.exit(1);
}
const dir = mkdtempSync(join(tmpdir(), "lh-"));
const corridas = [];

for (let i = 1; i <= 3; i++) {
  const salida = join(dir, `${i}.json`);
  execSync(
    `bunx --bun lighthouse@13 "${url}" --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="${salida}" --quiet`,
    { stdio: "inherit" },
  );
  const j = JSON.parse(readFileSync(salida, "utf8"));
  const a = j.audits;
  const m = a.metrics.details.items[0];
  // Lighthouse 13: el elemento y las fases del LCP viven en la insight lcp-breakdown (una tabla de fases y el nodo).
  const desglose = a["lcp-breakdown-insight"]?.details?.items ?? [];
  const tablaDeFases = desglose.find((i) => i.type === "table")?.items ?? [];
  const nodo = desglose.find((i) => i.type === "node");
  // Si Lighthouse vuelve a mover estos datos (pasó de la 12 a la 13), mejor fallar que mostrar un LCP vacío.
  if (!nodo || tablaDeFases.length === 0) {
    console.error(`No se encontró el elemento ni las fases del LCP en ${salida}: ¿cambió el formato de Lighthouse? Ajusta lh.mjs.`);
    process.exit(1);
  }
  corridas.push({
    rendimiento: Math.round(j.categories.performance.score * 100),
    accesibilidad: Math.round(j.categories.accessibility.score * 100),
    buenasPracticas: Math.round(j.categories["best-practices"].score * 100),
    seo: Math.round(j.categories.seo.score * 100),
    lcp: a["largest-contentful-paint"].displayValue,
    tbt: a["total-blocking-time"].displayValue,
    fcpObservado: Math.round(m.observedFirstContentfulPaint),
    elemento: nodo.snippet?.slice(0, 120) ?? "?",
    fases: tablaDeFases.map((f) => `${f.label} ${Math.round(f.duration)}ms`).join(", "),
  });
}

console.table(
  corridas.map((c) => ({
    rendimiento: c.rendimiento,
    accesibilidad: c.accesibilidad,
    buenasPracticas: c.buenasPracticas,
    seo: c.seo,
    lcp: c.lcp,
    tbt: c.tbt,
    fcpObservado: c.fcpObservado,
  })),
);
const orden = [...corridas].sort((a, b) => a.rendimiento - b.rendimiento);
const mediana = orden[1];
console.log(`\nMediana de rendimiento: ${mediana.rendimiento} (la CI se queda con la mejor de 3 y exige 90)`);
console.log(`Elemento LCP: ${mediana.elemento}`);
console.log(`Fases del LCP: ${mediana.fases}`);
console.log(
  'Si "Element render delay" domina con el hilo principal libre, busca filtros o mezclas caras en la portada (ver CODING_STANDARDS.md).',
);
console.log(`JSON completos en ${dir}`);

// Comprobaciones mecánicas de los documentos para Clientes, de los créditos y de la versión de Bun. Corre en `bun run verificar` y en la CI.
//   1. Las palabras _Avoid_ de la sección "Contrato" del glosario no aparecen en los documentos para Clientes.
//   2. Cada fuente de src/fonts/ tiene su fila en CREDITOS.md.
//   3. vercel.ts instala y compila con la misma versión de Bun que packageManager (ADR 0006).
//   4. docs/decisiones.md: decisiones numeradas 1…N sin repetir y cada tabla bajo su «## Ronda N:».
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (ruta) => readFileSync(resolve(raiz, ruta), "utf8");
const errores = [];

// 1. Palabras vetadas por el glosario (solo la sección "Contrato": es el vocabulario de estos documentos).
const glosario = leer("GLOSSARY.md");
const seccion = glosario.split(/^## /m).find((s) => s.startsWith("Contrato")) ?? "";
const vetadas = [...seccion.matchAll(/^_Avoid_:\s*(.+)$/gm)].flatMap((m) => m[1].split(",").map((p) => p.trim().toLowerCase()));
// Palabras vetadas que también son comunes con otro sentido (un proveedor de hosting, un formulario, datos de contacto): un chequeo por palabra daría falsos positivos.
const excepciones = new Set(["proveedor", "contacto", "formulario"]);
const escritos = [
  ...readdirSync(resolve(raiz, "docs/negocio/documentos"))
    .filter((f) => /\.(html|json)$/.test(f))
    .map((f) => `docs/negocio/documentos/${f}`),
  ...["terminos-y-condiciones", "hoja-de-aceptacion", "materiales-del-cliente", "capacitacion-y-entrega"].map(
    (f) => `docs/negocio/${f}.md`,
  ),
];
for (const archivo of escritos) {
  leer(archivo)
    .split(/\r?\n/)
    .forEach((linea, i) => {
      const texto = linea.toLowerCase();
      for (const palabra of vetadas) {
        if (excepciones.has(palabra)) continue;
        if (new RegExp(`(?<![\\p{L}\\p{N}])${palabra}(?![\\p{L}\\p{N}])`, "u").test(texto))
          errores.push(`${archivo}:${i + 1}: «${palabra}» está vetada por el glosario`);
      }
    });
}

// 2. Cada fuente tiene su fila en CREDITOS.md.
const creditos = leer("CREDITOS.md").toLowerCase();
for (const archivo of readdirSync(resolve(raiz, "src/fonts"))) {
  const familia = basename(archivo, ".woff2")
    .replace(/-(latin|\d+|normal|italic|variable).*$/, "")
    .replace(/-/g, " ");
  if (!creditos.includes(`| ${familia} |`)) errores.push(`src/fonts/${archivo}: falta la fila «${familia}» en CREDITOS.md`);
}

// 3. La versión de Bun vive en package.json y, como texto literal, en vercel.ts (Vercel trae un Bun más viejo
// que no lee bun.lock, y no acepta valores calculados): si una cambia sin la otra, el deploy falla después del push.
const bunDelProyecto = JSON.parse(leer("package.json")).packageManager?.match(/^bun@(.+)$/)?.[1];
const bunEnVercel = [...leer("vercel.ts").matchAll(/bun@([\w.-]+)/g)].map((m) => m[1]);
if (!bunDelProyecto) errores.push("package.json: packageManager no es bun@<versión>");
else if (bunEnVercel.length === 0) errores.push("vercel.ts: no fija la versión de Bun (bunx bun@<versión>)");
if (bunDelProyecto)
  for (const version of bunEnVercel)
    if (version !== bunDelProyecto) errores.push(`vercel.ts: usa bun@${version}, pero packageManager es bun@${bunDelProyecto}`);

// 4. Dos ramas que agregan decisiones a la vez pueden usar el mismo número (pasó con la 125 en el #31): git solo
// avisa si las dos escriben en el mismo lugar. Los números van seguidos y sin repetir, y entre dos tablas hay un
// «## Ronda N:» (la primera tabla va bajo el título); las rondas también van seguidas.
const decisiones = leer("docs/decisiones.md").split(/\r?\n/);
let esperada = 1;
let rondaEsperada = 2;
let tablas = 0;
let rondaDesdeLaTabla = true;
decisiones.forEach((linea, i) => {
  const donde = `docs/decisiones.md:${i + 1}`;
  const ronda = linea.match(/^## Ronda (\d+)\b/);
  if (ronda) {
    if (Number(ronda[1]) !== rondaEsperada) errores.push(`${donde}: «Ronda ${ronda[1]}», se esperaba la ${rondaEsperada}`);
    rondaEsperada = Number(ronda[1]) + 1;
    rondaDesdeLaTabla = true;
  }
  if (/^\| # \| Decisión \|/.test(linea)) {
    if (tablas++ > 0 && !rondaDesdeLaTabla) errores.push(`${donde}: tabla de decisiones sin su «## Ronda N:» encima`);
    rondaDesdeLaTabla = false;
  }
  const fila = linea.match(/^\| (\d+) \|/);
  if (fila) {
    if (Number(fila[1]) !== esperada) errores.push(`${donde}: decisión ${fila[1]}, se esperaba la ${esperada} (¿otra rama usó el número?)`);
    esperada = Number(fila[1]) + 1;
  }
});

if (errores.length) {
  console.error(errores.join("\n"));
  process.exit(1);
}
console.log("Documentos, créditos, versión de Bun y numeración de decisiones: sin hallazgos.");

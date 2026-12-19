// Comprobaciones mecánicas de los documentos para Clientes y de los créditos. Corre en `bun run verificar` y en la CI.
//   1. Las palabras _Avoid_ de la sección "Contrato" del glosario no aparecen en los documentos para Clientes.
//   2. Cada fuente de src/fonts/ tiene su fila en CREDITOS.md.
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

if (errores.length) {
  console.error(errores.join("\n"));
  process.exit(1);
}
console.log("Documentos y créditos: sin hallazgos.");

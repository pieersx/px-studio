// PDFs formales para Clientes: contrato (Premium, con anexos) y hoja de aceptación (Básico y Pro).
// Uso: bun run documentos [datos.json]
//   sin datos.json: genera las plantillas en blanco (con espacios para completar a mano).
//   con datos.json: ver docs/negocio/documentos/ejemplo-cliente.json. Los PDFs van a documentos-generados/ (no se sube a Git).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = resolve(raiz, "docs/negocio/documentos");
const salida = resolve(raiz, "documentos-generados");
mkdirSync(salida, { recursive: true });

const leerJson = (ruta) => {
  try {
    return JSON.parse(readFileSync(ruta, "utf8"));
  } catch (error) {
    throw new Error(`No pude leer ${ruta}: ${error.message}`);
  }
};
const estudio = leerJson(resolve(carpeta, "estudio.json"));
const datos = process.argv[2] ? leerJson(resolve(process.argv[2])) : {};
const d = { ...estudio, ...datos };

// Hitos de pago: 50% / 30% / 20% del precio. Es la única fuente de los porcentajes.
const HITOS = [0.5, 0.3, 0.2];
const soles = (n) => `S/ ${Math.round(n).toLocaleString("en-US")}`;
if (typeof d.precio_numero === "number") {
  d.precio = soles(d.precio_numero);
  HITOS.forEach((parte, i) => (d[`hito_${i + 1}`] = soles(d.precio_numero * parte)));
}
d.porcentajes = HITOS.map((parte) => Math.round(parte * 100)).join(" · ") + " %";
if (typeof d.plazo_semanas === "number") d.semana_pruebas_menos_1 = d.plazo_semanas - 1;
if (typeof d.mantenimiento_numero === "number") d.mantenimiento = soles(d.mantenimiento_numero);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const css = readFileSync(resolve(carpeta, "estilo.css"), "utf8").replaceAll("__FUENTES__", pathToFileURL(resolve(raiz, "src/fonts")).href);
const pie = `PX Studio · ${esc(estudio.estudio_correo)} · ${esc(estudio.estudio_whatsapp)}`;
// Cada <section class="pagina"> termina con su pie y su número.
const numerar = (html) => {
  const paginas = html.match(/<section class="pagina">[\s\S]*?<\/section>/g) || [];
  let i = 0;
  return html.replace(
    /(<section class="pagina">[\s\S]*?)<\/section>/g,
    (_, cuerpo) => `${cuerpo}<div class="pie"><span>${pie}</span><span>Página ${++i} de ${paginas.length}</span></div></section>`,
  );
};
const faltan = new Set();
const llenar = (html) =>
  numerar(html)
    .replace("/*ESTILO*/", css)
    .replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (d[k] !== undefined && d[k] !== "") return esc(d[k]);
      faltan.add(k);
      return '<span class="hueco"></span>';
    });

const nombre = d.cliente_nombre
  ? d.cliente_nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  : "plantilla";
const navegador = await chromium.launch({ channel: "chrome" }).catch((error) => {
  throw new Error(`No pude abrir Chrome (¿está instalado?): ${error.message}`);
});
try {
  for (const archivo of ["contrato", "hoja-de-aceptacion"]) {
    const pagina = await navegador.newPage();
    const html = llenar(readFileSync(resolve(carpeta, `${archivo}.html`), "utf8"));
    const temporal = resolve(salida, `.${archivo}.html`);
    writeFileSync(temporal, html);
    await pagina.goto(pathToFileURL(temporal).href);
    await pagina.evaluate(() => document.fonts.ready);
    const desbordadas = await pagina.evaluate(() =>
      [...document.querySelectorAll(".pagina")].map((p, i) => (p.scrollHeight > p.clientHeight + 1 ? i + 1 : 0)).filter(Boolean),
    );
    if (desbordadas.length)
      throw new Error(`${archivo}: el contenido no cabe en la(s) página(s) ${desbordadas.join(", ")}; acorta el texto`);
    const destino = resolve(salida, `${archivo}-${nombre}.pdf`);
    await pagina.pdf({
      path: destino,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    await pagina.close();
    console.log("PDF:", destino);
  }
} finally {
  await navegador.close();
}
if (faltan.size) console.log(`Quedaron en blanco (sin datos): ${[...faltan].join(", ")}`);

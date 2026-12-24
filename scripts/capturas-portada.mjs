// Capturas de una demo para la portada de PX Studio (public/home), sacadas de la demo real (decisión 72).
// Uso: con el servidor corriendo, bun run capturas:portada <demo> [base]   (por defecto discoteca en http://localhost:3000)
// Celular 390×844 a 2x (780×1688) y navegador 1280×800, en webp. La barra de la demo se oculta: la portada pone su propio marco.
import { chromium, devices } from "@playwright/test";
import sharp from "sharp";

const demo = process.argv[2] ?? "discoteca";
const base = process.argv[3] ?? "http://localhost:3000";

const sinBarra =
  "nextjs-portal, body > div > div.sticky:first-child, .sticky.top-0.z-\\[70\\] { display: none !important; } header.sticky { top: 0 !important; }";

// Una venta recién llegada por la web, la misma del aviso de la portada: sin ella la Vista del dueño dice «Nuevos 0».
const ventaWeb = {
  brosteria: {
    clave: "px-demo-brosteria-pedidos",
    dato: {
      id: "E5T1R",
      hora: "19:51",
      cliente: "Valeria T.",
      zona: "Magdalena",
      items: [{ name: "Combo Familiar", q: 1 }],
      total: 74.9,
      pago: "Yape",
      estado: "nuevo",
      live: true,
    },
  },
  barberia: {
    clave: "px-demo-barberia-citas",
    dato: {
      id: "E5T1R",
      corte: "Taper fade",
      barbero: "kevin",
      dia: "Hoy",
      hora: "16:15",
      cliente: "Álvaro N.",
      precio: 35,
      adelanto: true,
      live: true,
    },
  },
}[demo];

// La Vista del dueño: en celular va en el segundo celular de la portada (decisión 146).
const dueno = async (p) => {
  if (ventaWeb) await p.evaluate(({ clave, dato }) => localStorage.setItem(clave, JSON.stringify([dato])), ventaWeb);
  await p.goto(p.url() + "/dueno");
  await p.waitForLoadState("networkidle");
  await p.addStyleTag({ content: sinBarra });
  // Las ayudas de la Demo («Reiniciar demo», «Haz un pedido en la vista del cliente») no son parte del sistema que se vende.
  await p.evaluate(() => {
    for (const el of document.querySelectorAll("main button, main p, main div")) {
      const t = el.textContent.trim();
      if (t === "Reiniciar demo" || /^(Haz|Reserva|Compra) .*en la vista del cliente.*\.$/.test(t)) el.style.display = "none";
    }
  });
};

// Qué se captura de cada demo: [archivo, ancho, alto, preparar la página]
const tomas = {
  discoteca: [
    ["orbita-inicio", "movil", async () => {}],
    ["orbita-dueno-movil", "movil", dueno],
  ],
  brosteria: [
    ["don-lucho-inicio", "movil", async () => {}],
    ["don-lucho-dueno-movil", "movil", dueno],
    ["don-lucho-pedidos", "pc", dueno],
  ],
  barberia: [
    ["navaja-inicio", "movil", async () => {}],
    ["navaja-dueno-movil", "movil", dueno],
  ],
};
if (!tomas[demo]) throw new Error(`No hay capturas definidas para "${demo}". Agrégalas en scripts/capturas-portada.mjs.`);

const equipos = {
  movil: { ...devices["iPhone 15"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  pc: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
};
const salida = { movil: [780, 1688], pc: [1280, 800] };

const navegador = await chromium.launch();
for (const [archivo, equipo, preparar] of tomas[demo]) {
  const opciones = { ...equipos[equipo] };
  delete opciones.defaultBrowserType;
  const pagina = await (await navegador.newContext({ ...opciones, reducedMotion: "reduce" })).newPage();
  await pagina.goto(`${base}/demos/${demo}`);
  await pagina.waitForLoadState("networkidle");
  await pagina.addStyleTag({ content: sinBarra });
  await preparar(pagina);
  await pagina.waitForTimeout(900);
  const [w, h] = salida[equipo];
  await sharp(await pagina.screenshot())
    .resize(w, h, { fit: "cover", position: "top" })
    .webp({ quality: 80 })
    .toFile(`public/home/${archivo}.webp`);
  await pagina.close();
  console.log(`public/home/${archivo}.webp`);
}
await navegador.close();

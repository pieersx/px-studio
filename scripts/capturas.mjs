// Capturas de una ruta en iPhone (WebKit), Android, un celular angosto de 360 px y PC 1920×1080, con movimiento reducido.
// Uso: bun run capturas [ruta] [base], p. ej. bun run capturas demos/discoteca   (por defecto /demos/discoteca en http://localhost:3000; el servidor debe estar corriendo)
// Sirve también cuando el panel del navegador está oculto: ahí las animaciones se congelan y la página se ve vacía.
import { chromium, devices, webkit } from "@playwright/test";
import { mkdirSync } from "node:fs";

// Git Bash convierte "/demos/x" en "C:/Program Files/Git/demos/x": se recupera la ruta y se acepta sin barra inicial.
const crudo = (process.argv[2] ?? "demos/discoteca").replace(/^[A-Za-z]:\/.*?\/Git\//, "/");
const ruta = crudo.startsWith("/") ? crudo : `/${crudo}`;
const base = process.argv[3] ?? "http://localhost:3000";
const carpeta = "capturas";
mkdirSync(carpeta, { recursive: true });

const equipos = [
  ["android", chromium, devices["Pixel 7"]],
  ["angosto", chromium, { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } }],
  ["pc", chromium, { viewport: { width: 1920, height: 1080 } }],
  // Al final: en Windows WebKit no corre y así quedan hechas las demás.
  ["iphone", webkit, devices["iPhone 15"]],
];

const nombre = ruta.replace(/^\//, "").replace(/\//g, "-") || "inicio";
for (const [equipo, motor, opciones] of equipos) {
  const navegador = await motor.launch();
  const pagina = await (await navegador.newContext({ ...opciones, reducedMotion: "reduce" })).newPage();
  await pagina.goto(base + ruta);
  await pagina.waitForLoadState("networkidle");
  await pagina.waitForTimeout(800);
  await pagina.screenshot({ path: `${carpeta}/${nombre}-${equipo}.png` });
  await pagina.screenshot({ path: `${carpeta}/${nombre}-${equipo}-completa.png`, fullPage: true });
  await navegador.close();
  console.log(`${carpeta}/${nombre}-${equipo}.png`);
}

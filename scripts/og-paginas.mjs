// Vista previa al compartir por WhatsApp la portada y las Demos de una sola página: 1200×630 JPEG de la página real,
// en el opengraph-image.jpg de cada ruta. Las de los Eventos de Órbita salen de scripts/orbita-og.mjs.
// Uso: con el servidor corriendo, bun run og:paginas [base]   (por defecto http://localhost:3000)
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const paginas = [
  ["/", "src/app", "PX Studio: tu pollería, barbería o discoteca vende mientras tú atiendes"],
  ["/demos/brosteria", "src/app/demos/brosteria", "Demo de la pollería Don Lucho: Cruje hasta el hueso"],
  ["/demos/barberia", "src/app/demos/barberia", "Demo de la barbería Navaja & Co.: Tu silla, sin esperar"],
];

const navegador = await chromium.launch();
await Promise.all(
  paginas.map(async ([ruta, carpeta, alt]) => {
    const pagina = await (
      await navegador.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
    ).newPage();
    await pagina.goto(base + ruta);
    await pagina.waitForLoadState("networkidle");
    // Sin las barras de arriba: a ese tamaño solo quitan sitio.
    await pagina.addStyleTag({ content: "nextjs-portal, [data-fuera-44px], body header.sticky { display: none !important; }" });
    await pagina.waitForTimeout(1600);
    await sharp(await pagina.screenshot())
      .resize(1200, 630)
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(`${carpeta}/opengraph-image.jpg`);
    writeFileSync(`${carpeta}/opengraph-image.alt.txt`, alt);
    console.log(`${carpeta}/opengraph-image.jpg`);
  }),
);
await navegador.close();

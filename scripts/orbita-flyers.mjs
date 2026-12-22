// Arte de los Flyers de Órbita: foto real a todo color, persona recortada delante y el nombre del Evento con su propia letra.
// La fecha, el lineup y el precio no van aquí: los escribe flyer.tsx desde data.ts, así cambian sin repetir el arte.
// Genera arte-<id>.webp (1200×1500), escena-<id>.webp (sin letras, para el Pase) y fondo-<id>.webp (miniatura
// desenfocada para la portada) en public/demos/discoteca.
// Uso: bun run flyers [id]
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const fuentes = "scripts/orbita-flyers";
const salida = "public/demos/discoteca";
const [W, H] = [1200, 1500];
const datos = (archivo, tipo) => `data:${tipo};base64,${readFileSync(`${fuentes}/${archivo}`).toString("base64")}`;
const foto = (nombre) => datos(`${nombre}.webp`, "image/webp");
const letra = (nombre) => `@font-face{font-family:titulo;src:url(${datos(`${nombre}.woff2`, "font/woff2")})}`;

/** Relieve de cartel: capas de sombra hacia abajo que dan grosor a la letra. */
const grosor = (color, alto, dx = 0) =>
  Array.from({ length: alto }, (_, i) => `${((i + 1) * dx).toFixed(1)}px ${i + 1}px 0 ${color}`).join(",");

const flyers = {
  salsa: `
    <style>${letra("shrikhand")}
      .fondo{background:url(${foto("fondo-orquesta")}) 50% 0/118%;filter:saturate(1.15) contrast(1.05)}
      .luz{background:radial-gradient(60% 42% at 54% 34%,#ffb02ecc,#ff5a0066 55%,transparent 100%);mix-blend-mode:screen}
      .persona{left:50px;top:165px;width:1120px;filter:drop-shadow(0 0 50px #ff7a1a) drop-shadow(0 30px 40px #0009)}
      h1{top:622px;left:46px;font-size:262px;line-height:.79;transform:rotate(-6deg);color:#fff3d0;-webkit-text-stroke:0}
      h1 b{text-shadow:${grosor("#d8330b", 16, -0.7)},-14px 34px 40px #2a0500}
      h1 b+b{color:#ffd21f;margin-left:190px}
    </style>
    <i class="fondo"></i><i class="luz"></i><img class="persona" src="${foto("recorte-pareja")}">
    <i style="background:linear-gradient(180deg,#1a0400b0 0,transparent 20%,transparent 42%,#1a0400d9 66%,#140300 80%)"></i>
    <h1><b>Salsa</b><b>Brava</b></h1>`,
  neon: `
    <style>${letra("tilt-neon")}
      .fondo,.persona{left:-60px;top:-370px;width:1290px}
      .fondo{filter:hue-rotate(118deg) saturate(1.5) brightness(1.05)}
      h1{top:640px;font-size:246px;line-height:.86;text-align:center;left:0;right:0;transform:rotate(-4deg);color:#fff0f8;-webkit-text-stroke:9px #ffd3ea}
      h1 b{text-shadow:0 0 10px #ff2e93,0 0 26px #ff2e93,0 0 60px #ff2e93,0 0 130px #ff0f7f,0 10px 30px #000c}
    </style>
    <img class="persona fondo" src="${foto("foto-led")}"><img class="persona" src="${foto("recorte-led")}">
    <i style="background:linear-gradient(200deg,#ff2e9300 30%,#ff2e9355 78%);mix-blend-mode:screen"></i>
    <i style="background:linear-gradient(180deg,#12000ce6 0,#12000c66 14%,transparent 26%,transparent 42%,#16000ec9 66%,#10000a 80%)"></i>
    <h1><b>Noche</b><b>Neón</b></h1>`,
  perreo: `
    <style>${letra("knewave")}
      .fondo{background:url(${foto("fondo-laser")}) 38% 0/auto 100%;filter:saturate(1.05) brightness(1.15)}
      .persona{left:-120px;top:120px;width:1440px;filter:drop-shadow(0 0 46px #19e07a) contrast(1.05)}
      h1{top:655px;left:0;right:0;text-align:center;transform:rotate(-5deg);color:#22f08a;line-height:.84}
      h1 b{font-size:240px;text-shadow:${grosor("#064d2b", 14, 0.5)},0 30px 40px #000d;-webkit-text-stroke:6px #03210f;paint-order:stroke fill}
      h1 b+b{font-size:208px;color:#fff;text-shadow:${grosor("#c5122c", 14, 0.5)},0 30px 40px #000d;-webkit-text-stroke-color:#3b020b}
    </style>
    <i class="fondo"></i><img class="persona" src="${foto("recorte-lentes")}">
    <i style="background:linear-gradient(180deg,#00140ab0 0,transparent 18%,transparent 42%,#00140ad0 66%,#000f07 80%)"></i>
    <h1><b>Perreo</b><b>Navideño</b></h1>`,
  anio: `
    <style>${letra("limelight")}
      .fondo{background:url(${foto("foto-brindis")}) 50% 0/112%;filter:saturate(1.15) brightness(1.12)}
      .confeti{background:url(${foto("fondo-confeti")}) 20% 0/auto 90% no-repeat;mix-blend-mode:screen;opacity:.75;-webkit-mask:radial-gradient(38% 30% at 47% 34%,transparent 60%,#000 120%)}
      h1{top:630px;left:0;right:0;text-align:center;line-height:.86;filter:drop-shadow(0 4px 0 #7a4a00) drop-shadow(0 9px 0 #4d2c00) drop-shadow(0 26px 30px #000)}
      h1 b{font-size:282px;color:transparent;background:linear-gradient(180deg,#fff8c4 18%,#ffe600 40%,#c98a00 54%,#fff3a0 62%,#ffcf1a 84%);-webkit-background-clip:text}
      h1 b+b{font-size:228px}
    </style>
    <i class="fondo"></i><i class="confeti"></i>
    <i style="background:linear-gradient(180deg,#0a0700c0 0,transparent 20%,transparent 38%,#0c0800cc 62%,#0a0700 80%)"></i>
    <h1><b>Año</b><b>Nuevo</b></h1>`,
};

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: W, height: H } });
for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(flyers)) {
  await pagina.setContent(`<style>*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#000}
    i,.persona,h1{position:absolute;display:block}i{inset:0}h1{font-family:titulo;font-weight:400}h1 b{display:block;font-weight:400}</style>${flyers[id]}`);
  await pagina.evaluate(async () => {
    await document.fonts.load("100px titulo");
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  const arte = await pagina.screenshot();
  await sharp(arte).webp({ quality: 80 }).toFile(`${salida}/arte-${id}.webp`);
  await sharp(arte)
    .resize(80, 100)
    .modulate({ saturation: 2, brightness: 0.75 })
    .blur(5)
    .webp({ quality: 60 })
    .toFile(`${salida}/fondo-${id}.webp`);
  await pagina.addStyleTag({ content: "h1{display:none!important}" });
  await sharp(await pagina.screenshot())
    .resize(800, 1000)
    .webp({ quality: 74 })
    .toFile(`${salida}/escena-${id}.webp`);
  console.log(id);
}
await navegador.close();

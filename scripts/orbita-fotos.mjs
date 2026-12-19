// Genera las fotos de los flyers de Órbita ya teñidas y el fondo desenfocado de cada noche.
// Hornearlas evita filtros y mezclas en el navegador, que en celulares lentos retrasan la primera pintura.
// Uso: node scripts/orbita-fotos.mjs
import sharp from "sharp";

const dir = "public/demos/discoteca";
const noches = [
  { id: "salsa", foto: "luces", enfoque: [0.6, 0.5], tinte: "#FF6A13" },
  { id: "neon", foto: "neon", enfoque: [0.35, 0.5], tinte: "#FF2E93" },
  { id: "perreo", foto: "pantalla", enfoque: [0.4, 0.6], tinte: "#19E07A" },
  { id: "anio", foto: "bola", enfoque: [0.45, 0.3], tinte: "#FFE600" },
];

for (const n of noches) {
  const src = sharp(`${dir}/${n.foto}.webp`);
  const { width: w, height: h } = await src.metadata();
  // Recorte 4:5 centrado en el punto de interés de la foto.
  const cw = Math.min(w, Math.round((h * 4) / 5));
  const ch = Math.round((cw * 5) / 4);
  const left = Math.round(Math.min(w - cw, Math.max(0, n.enfoque[0] * w - cw / 2)));
  const top = Math.round(Math.min(h - ch, Math.max(0, n.enfoque[1] * h - ch / 2)));
  const base = await sharp(`${dir}/${n.foto}.webp`)
    .extract({ left, top, width: cw, height: ch })
    .grayscale()
    .linear(1.25, -32)
    .toColourspace("srgb")
    .toBuffer();
  const tinte = { create: { width: cw, height: ch, channels: 3, background: n.tinte } };

  // sharp aplica el recorte de tamaño después de la mezcla: se mezcla primero y se redimensiona aparte.
  const tenida = await sharp(base)
    .composite([{ input: await sharp(tinte).png().toBuffer(), blend: "multiply" }])
    .png()
    .toBuffer();
  await sharp(tenida).resize(1200, 1500).webp({ quality: 72 }).toFile(`${dir}/flyer-${n.id}.webp`);
  await sharp(tenida).resize(80, 100).modulate({ saturation: 1.5 }).blur(5).webp({ quality: 60 }).toFile(`${dir}/fondo-${n.id}.webp`);
  console.log(n.id, `${cw}x${ch}`);
}

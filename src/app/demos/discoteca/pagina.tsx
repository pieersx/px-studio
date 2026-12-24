import type { Metadata } from "next";
import { DemoBar } from "@/components/demos/demo-bar";
import { nombreDelEvento, type Noche } from "./data";
import { Discoteca } from "./discoteca";
import { geistMono, generalSans, tanker } from "./fuentes";
import "./orbita.css";

// La misma página sirve /demos/discoteca y el link de cada Evento (decisión 70).

const nombre = nombreDelEvento;
const desde = (n: Noche) => Math.min(n.general.precio, n.vip.precio);

export function metadataDe(n: Noche): Metadata {
  const titulo = `${nombre(n)} · Órbita, Barranco`;
  const descripcion = `${n.fecha}, desde las ${n.hora}. ${n.genero}. Entradas desde S/${desde(n)} y Boxes en el Plano.`;
  const imagen = { url: `/demos/discoteca/og-${n.id}.jpg`, width: 1200, height: 630, alt: `Flyer de ${nombre(n)}, ${n.fecha}` };
  return {
    title: titulo,
    description: descripcion,
    openGraph: {
      title: titulo,
      description: descripcion,
      url: `/demos/discoteca/${n.slug}`,
      type: "website",
      locale: "es_PE",
      images: [imagen],
    },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [imagen.url] },
  };
}

export function PaginaDiscoteca({ noche }: { noche: Noche }) {
  return (
    <div className={`${tanker.variable} ${generalSans.variable} ${geistMono.variable}`}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="cliente" />
      <main>
        <Discoteca inicial={noche.id} />
      </main>
    </div>
  );
}

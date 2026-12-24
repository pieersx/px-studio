import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { letras } from "@/components/home/letras";
import { Nav } from "@/components/home/nav";
import { LoQueVesTu, Pie, Precios, Proceso } from "@/components/home/secciones";
import { RubroElegido } from "@/components/home/rubro";
import { Trabajo } from "@/components/home/trabajo";
import { TuDemo } from "@/components/home/tu-demo";
import { paquetes } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Para Google: quién es el estudio, dónde atiende y qué vende. Solo datos que se ven en la página.
const datos = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.brand,
  description: "Páginas web con pedidos, reservas y entradas para negocios de Lima.",
  url: site.url,
  image: `${site.url}/opengraph-image.jpg`,
  telephone: `+${site.whatsapp}`,
  email: site.email,
  areaServed: { "@type": "City", name: "Lima" },
  address: { "@type": "PostalAddress", addressLocality: "Lima", addressCountry: "PE" },
  priceRange: "S/ 900 – S/ 15,000",
  sameAs: [site.github],
  makesOffer: paquetes.map((p) => ({
    "@type": "Offer",
    name: `Paquete ${p.nombre}`,
    description: `${p.para}, en ${p.semanas}. ${p.rango}`,
  })),
};

export default function Home() {
  return (
    <div className={letras}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />
      <Nav />
      <main>
        <RubroElegido>
          <Hero />
          <Trabajo />
          <LoQueVesTu />
          <Precios />
          <Proceso />
          <TuDemo />
        </RubroElegido>
      </main>
      <Pie />
    </div>
  );
}

import type { Metadata } from "next";
import { Geist } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
// Archivo (OFL), con su eje de ancho: la letra del estudio. Sin precarga: las Demos no la usan y no la descargan.
const archivo = localFont({
  src: "../fonts/archivo-latin-variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Páginas web para negocios en Lima · ${site.brand}`, template: `%s · ${site.brand}` },
  description:
    "Webs con pedidos, reservas y entradas para pollerías, barberías y discotecas de Lima. Prueba la demo en tu celular antes de pagar.",
  openGraph: { type: "website", locale: "es_PE", siteName: site.brand },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${geist.variable} ${archivo.variable} h-full`}>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

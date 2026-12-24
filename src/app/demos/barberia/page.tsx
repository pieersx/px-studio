import type { Metadata } from "next";
import { Sofia_Sans_Extra_Condensed } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { Barberia } from "./barberia";

const font = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-display-demo" });

export const metadata: Metadata = {
  title: "Demo de barbería · Navaja & Co.",
  description: "Elige el corte por su foto, tu barbero y la hora. Demo de reservas en línea para barberías, hecha por PX Studio en Lima.",
};

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="barbería" slug="barberia" vista="cliente" />
      <main>
        <Barberia />
      </main>
    </div>
  );
}

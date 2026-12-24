import type { Metadata } from "next";
import { Bagel_Fat_One } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { Brosteria } from "./brosteria";

const font = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-display-demo" });

export const metadata: Metadata = {
  title: "Demo de pollería · Don Lucho Broaster",
  description:
    "Carta con fotos, pago con Yape y seguimiento del pedido. Demo de pedidos en línea para pollerías, hecha por PX Studio en Lima.",
};

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="brostería" slug="brosteria" vista="cliente" />
      <main>
        <Brosteria />
      </main>
    </div>
  );
}

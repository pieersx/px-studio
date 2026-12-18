import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { Brosteria } from "./brosteria";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Demo brostería · Don Lucho Broaster" };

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

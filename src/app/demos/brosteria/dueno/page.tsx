import type { Metadata } from "next";
import { Bagel_Fat_One } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { DuenoBrosteria } from "./dueno";

const font = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Vista del dueño · Don Lucho Broaster" };

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="brostería" slug="brosteria" vista="dueno" />
      <main>
        <DuenoBrosteria />
      </main>
    </div>
  );
}

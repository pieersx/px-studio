import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { DuenoBrosteria } from "./dueno";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display-demo" });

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

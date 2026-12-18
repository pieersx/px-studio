import type { Metadata } from "next";
import { DM_Serif_Display } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { DuenoBarberia } from "./dueno";

const font = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Vista del dueño · Navaja & Co." };

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="barbería" slug="barberia" vista="dueno" />
      <main>
        <DuenoBarberia />
      </main>
    </div>
  );
}

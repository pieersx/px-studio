import type { Metadata } from "next";
import { Sofia_Sans_Extra_Condensed } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { DuenoBarberia } from "./dueno";

const font = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-display-demo" });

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

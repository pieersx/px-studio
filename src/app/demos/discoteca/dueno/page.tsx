import type { Metadata } from "next";
import { Unbounded } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { DuenoDiscoteca } from "./dueno";

const font = Unbounded({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Vista del dueño · Órbita" };

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="dueno" />
      <main>
        <DuenoDiscoteca />
      </main>
    </div>
  );
}

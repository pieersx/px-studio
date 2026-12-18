import type { Metadata } from "next";
import { Unbounded } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { Discoteca } from "./discoteca";

const font = Unbounded({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Demo discoteca · Órbita · Noche Neón" };

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="cliente" />
      <main>
        <Discoteca />
      </main>
    </div>
  );
}

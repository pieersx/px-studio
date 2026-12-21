import type { Metadata } from "next";
import { DemoBar } from "@/components/demos/demo-bar";
import { generalSans, tanker } from "../fuentes";
import { PuertaDiscoteca } from "./puerta";

export const metadata: Metadata = { title: "Modo puerta · Órbita" };

export default function Page() {
  return (
    <div className={`${tanker.variable} ${generalSans.variable}`}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="puerta" />
      <main>
        <PuertaDiscoteca />
      </main>
    </div>
  );
}

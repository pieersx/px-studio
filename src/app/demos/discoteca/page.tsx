import type { Metadata } from "next";
import { DemoBar } from "@/components/demos/demo-bar";
import { Discoteca } from "./discoteca";
import { generalSans, tanker } from "./fuentes";
import "./orbita.css";

export const metadata: Metadata = { title: "Demo discoteca · Órbita, Barranco" };

export default function Page() {
  return (
    <div className={`${tanker.variable} ${generalSans.variable}`}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="cliente" />
      <main>
        <Discoteca />
      </main>
    </div>
  );
}

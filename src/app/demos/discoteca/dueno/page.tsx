import type { Metadata } from "next";
import { DemoBar } from "@/components/demos/demo-bar";
import { generalSans, tanker } from "../fuentes";
import "../orbita.css";
import { DuenoDiscoteca } from "./dueno";

export const metadata: Metadata = { title: "Vista del dueño · Órbita" };

export default function Page() {
  return (
    <div className={`${tanker.variable} ${generalSans.variable} font-[family-name:var(--font-general)]`}>
      <DemoBar rubro="discoteca" slug="discoteca" vista="dueno" />
      <main>
        <DuenoDiscoteca />
      </main>
    </div>
  );
}

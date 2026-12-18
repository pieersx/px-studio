import type { Metadata } from "next";
import { Unbounded } from "next/font/google";
import { DemoBar } from "@/components/demos/demo-bar";
import { Discoteca } from "./discoteca";

const font = Unbounded({ subsets: ["latin"], variable: "--font-display-demo" });

export const metadata: Metadata = { title: "Demo discoteca · Club Órbita" };

export default function Page() {
  return (
    <div className={font.variable}>
      <DemoBar rubro="discoteca" />
      <Discoteca />
    </div>
  );
}

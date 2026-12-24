import type { Metadata } from "next";
import Link from "next/link";
import { LogoPX } from "@/components/logo-px";

export const metadata: Metadata = { title: "Esta página no existe" };

export default function NoExiste() {
  return (
    <main className="flex min-h-svh flex-col justify-between bg-signal px-5 py-8 text-ink md:px-10">
      <LogoPX className="h-6 self-start text-paper" />
      <div>
        <h1 className="rotulo max-w-[12ch] text-[clamp(3rem,10vw,9rem)]">Aquí no hay nada.</h1>
        <Link href="/" className="mt-10 inline-flex min-h-14 items-center rounded-full bg-ink px-8 text-[18px] font-semibold text-paper">
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}

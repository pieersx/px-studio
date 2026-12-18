import type { Metadata } from "next";

// Prototipos de Direcciones visuales: privados, fuera de los buscadores.
export const metadata: Metadata = { title: "Laboratorio", robots: { index: false, follow: false } };

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return children;
}

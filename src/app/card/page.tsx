import type { Metadata } from "next";
import QRCode from "qrcode";
import { site } from "@/lib/site";
import { BusinessCard } from "./business-card";

export const metadata: Metadata = {
  title: "Tarjeta",
  description: `${site.owner} · ${site.role}`,
};

export default async function CardPage() {
  const qr = await QRCode.toString(`${site.url}/card`, {
    type: "svg",
    margin: 0,
    color: { dark: "#141310", light: "#00000000" },
  });
  return (
    <main className="grain grid min-h-[100svh] place-items-center bg-paper-2 px-5 py-10">
      <BusinessCard qrSvg={qr} />
    </main>
  );
}

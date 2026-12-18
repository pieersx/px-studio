"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { CalendarDays, Globe, MessageCircle, QrCode, RotateCcw, UserPlus } from "lucide-react";
import { site, waLink } from "@/lib/site";

function vcard() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${site.owner} · ${site.brand}`,
    `ORG:${site.brand}`,
    `TITLE:${site.role}`,
    `TEL;TYPE=CELL:+${site.whatsapp}`,
    `EMAIL:${site.email}`,
    `URL:${site.url}`,
    "END:VCARD",
  ];
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(lines.join("\n"))}`;
}

export function BusinessCard({ qrSvg }: { qrSvg: string }) {
  const [flipped, setFlipped] = useState(false);

  const actions = [
    { icon: MessageCircle, label: "WhatsApp", href: waLink("Hola Piers, te escribo desde tu tarjeta."), primary: true },
    { icon: Globe, label: "Portafolio y demos", href: "/" },
    { icon: CalendarDays, label: "Agendar llamada", href: site.calendar },
  ];

  return (
    <div className="w-full max-w-[390px] [perspective:1400px]">
      <motion.div
        className="relative h-[640px] [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 14 }}
      >
        {/* Frente */}
        <section className="absolute inset-0 flex flex-col rounded-[28px] bg-ink p-7 text-paper shadow-[0_40px_80px_-30px_rgba(20,19,16,0.6)] [backface-visibility:hidden]">
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-full bg-paper font-mono text-[12px] font-semibold text-ink">
              PX
            </span>
            <button
              onClick={() => setFlipped(true)}
              className="flex items-center gap-1.5 rounded-full border border-paper/20 px-3 py-1.5 text-[12px] text-paper/80 hover:border-paper/60"
            >
              <QrCode className="size-3.5" /> Mi QR
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mt-auto"
          >
            <p className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">{site.brand}</p>
            <h1 className="mt-3 font-serif text-[64px] leading-[0.9] tracking-tight">{site.owner}</h1>
            <p className="mt-3 text-[15px] leading-snug text-paper/65">{site.role}</p>
            <p className="mt-1 text-[15px] text-paper/65">{site.city}</p>
          </motion.div>

          <div className="mt-10 space-y-2.5">
            {actions.map((a, i) => (
              <motion.a
                key={a.label}
                href={a.href}
                target={a.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07, duration: 0.6 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[15px] font-medium ${
                  a.primary ? "bg-signal text-ink" : "bg-paper/[0.07] hover:bg-paper/[0.12]"
                }`}
              >
                <a.icon className="size-4.5" />
                {a.label}
              </motion.a>
            ))}
            <a
              href={vcard()}
              download="piers-pxstudio.vcf"
              className="flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[15px] font-medium text-paper/80 hover:text-paper"
            >
              <UserPlus className="size-4.5" /> Guardar contacto
            </a>
          </div>
        </section>

        {/* Reverso */}
        <section className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] bg-paper p-8 text-ink shadow-[0_40px_80px_-30px_rgba(20,19,16,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="font-mono text-[11px] tracking-[0.16em] text-ink-2 uppercase">Escanea para guardarme</p>
          <div className="mt-8 size-[240px]" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <p className="mt-8 font-serif text-[30px] italic">{site.brand}</p>
          <p className="text-[13px] text-ink-2">{site.url.replace("https://", "")}</p>
          <button
            onClick={() => setFlipped(false)}
            className="mt-10 flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-[13px] hover:border-ink"
          >
            <RotateCcw className="size-3.5" /> Volver
          </button>
        </section>
      </motion.div>
    </div>
  );
}

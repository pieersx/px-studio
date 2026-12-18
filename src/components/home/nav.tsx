"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { site, waLink } from "@/lib/site";

const links = [
  { href: "#trabajo", label: "Trabajo" },
  { href: "#servicios", label: "Servicios" },
  { href: "#proceso", label: "Proceso" },
  { href: "#contacto", label: "Contacto" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 24));

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
      style={{
        backgroundColor: solid ? "rgba(243,239,230,0.86)" : "rgba(243,239,230,0)",
        backdropFilter: solid ? "blur(10px)" : "none",
        borderBottom: solid ? "1px solid var(--color-line)" : "1px solid transparent",
      }}
    >
      <nav className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 md:px-10">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.brand}, inicio`}>
          <span className="grid size-8 place-items-center rounded-full bg-ink font-mono text-[11px] font-semibold tracking-tight text-paper">
            PX
          </span>
          <span className="text-[15px] font-medium tracking-tight">{site.brand}</span>
        </Link>
        <ul className="hidden items-center gap-8 text-[14px] text-ink-2 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={waLink("Hola Piers, quiero cotizar una web para mi negocio.")}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-paper transition-transform hover:-translate-y-0.5"
        >
          Cotizar
        </a>
      </nav>
    </motion.header>
  );
}

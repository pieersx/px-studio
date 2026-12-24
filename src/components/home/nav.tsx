import Link from "next/link";
import { LogoPX } from "@/components/logo-px";
import { site } from "@/lib/site";

const links = [
  { href: "#demos", label: "Demos" },
  { href: "#precios", label: "Precios" },
];

// La misma barra negra con botón naranja que acompaña a cada Demo: quien vuelve de una reconoce dónde está.
export function Nav() {
  return (
    <header className="sticky top-0 z-50 bg-ink text-paper">
      <nav aria-label="Principal" className="mx-auto flex h-14 max-w-[1440px] items-center gap-1 px-4 sm:gap-4 md:px-10">
        <Link href="/" className="mr-auto flex min-h-11 min-w-11 items-center gap-3" aria-label={`${site.brand}, inicio`}>
          <LogoPX />
          <span className="hidden text-[16px] font-semibold tracking-tight sm:inline">{site.brand}</span>
        </Link>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="flex min-h-11 items-center px-2.5 text-[15px] font-medium underline-offset-4 hover:underline"
          >
            {l.label}
          </a>
        ))}
        <a
          href="#tu-demo"
          className="flex min-h-11 items-center rounded-full bg-signal px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff6a42] sm:px-5"
        >
          Mi demo gratis
        </a>
      </nav>
    </header>
  );
}

// Marca de Órbita (decisión 60): un punto con un anillo en órbita y un satélite que da una vuelta al cargar.

export function LogoOrbita({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 48 48" className="size-10 shrink-0" aria-hidden>
        <circle cx="24" cy="24" r="7" fill="currentColor" />
        <ellipse cx="24" cy="24" rx="21" ry="9" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(-24 24 24)" />
        <g className="satelite" style={{ transformOrigin: "24px 24px" }}>
          <circle cx="44" cy="20" r="3.4" fill="var(--logo-acento, #FFE600)" transform="rotate(-24 24 24)" />
        </g>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[26px] tracking-[0.01em]">ÓRBITA</span>
        <span className="mt-0.5 block text-[13px] opacity-75">Barranco</span>
      </span>
    </span>
  );
}

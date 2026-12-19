import { useId } from "react";
import type { Fade } from "./data";

// Perfil ilustrado que muestra la altura de cada degradado. Mismo estilo plano que las
// ilustraciones de la Demo, para que el menú se lea de un vistazo.

const HAIR = "#1B1713";
const SKIN = "#C48A5E";
const SKIN_D = "#A9714A";

// y donde termina el pelo sólido y y donde ya se ve piel, sobre un lienzo de 120.
const niveles: Record<Fade, [number, number]> = {
  taper: [66, 86],
  low: [56, 74],
  mid: [46, 64],
  burst: [52, 70],
  crop: [46, 64],
  mullet: [52, 70],
  buzz: [30, 30],
  diseno: [56, 74],
  barba: [56, 74],
};

export function CorteDiagrama({ fade, className }: { fade: Fade; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const [solid, skin] = niveles[fade];
  const burst = fade === "burst" || fade === "mullet";

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <clipPath id={`head-${uid}`}>
          <ellipse cx="58" cy="58" rx="31" ry="37" />
        </clipPath>
        <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={HAIR} />
          <stop offset={solid / 120} stopColor={HAIR} />
          <stop offset={skin / 120} stopColor={HAIR} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`zona-${uid}`}>
          {/* solo nuca, lados y coronilla: la cara queda despejada */}
          <path d="M0 0 L80 0 L80 28 Q70 34 66 44 L64 76 Q62 92 50 120 L0 120 Z" />
        </clipPath>
        <radialGradient id={`burst-${uid}`} cx="0.45" cy="0.56" r="0.3">
          <stop offset="0.35" stopColor={HAIR} stopOpacity="0" />
          <stop offset="1" stopColor={HAIR} />
        </radialGradient>
      </defs>

      {/* cuello y cabeza */}
      <path d="M46 88 L46 120 L74 120 L72 86 Z" fill={SKIN_D} />
      <ellipse cx="58" cy="58" rx="31" ry="37" fill={SKIN} />
      <path d="M87 52 Q96 62 89 68 L86 68 Z" fill={SKIN} />

      {/* pelo de los lados y la nuca */}
      <g clipPath={`url(#head-${uid})`}>
        <g clipPath={`url(#zona-${uid})`}>
          {fade === "buzz" ? (
            <rect x="0" y="0" width="84" height="64" fill={HAIR} opacity="0.55" />
          ) : burst ? (
            <rect x="0" y="0" width="82" height="120" fill={`url(#burst-${uid})`} />
          ) : (
            <rect x="0" y="0" width="82" height="120" fill={`url(#fade-${uid})`} />
          )}
        </g>
      </g>

      {/* volumen arriba */}
      {fade !== "buzz" && <path d="M28 40 Q30 14 58 16 Q84 16 88 34 Q74 26 56 30 Q40 32 28 40 Z" fill={HAIR} />}
      {fade === "crop" && <path d="M70 24 Q86 22 92 34 Q84 33 76 36 Z" fill={HAIR} />}
      {fade === "mullet" && <path d="M28 52 Q22 80 34 98 Q40 84 40 66 Z" fill={HAIR} />}

      {/* ojo y ceja: hacen legible el perfil */}
      <circle cx="80" cy="52" r="1.9" fill={HAIR} />
      <path d="M75 45 Q80 43 85 45" stroke={HAIR} strokeWidth="1.6" fill="none" strokeLinecap="round" />

      {/* oreja */}
      <ellipse cx="55" cy="62" rx="5.5" ry="8.5" fill={SKIN_D} />

      {fade === "diseno" && (
        <path d="M34 58 L46 50 L60 52 M36 66 L50 60" stroke={SKIN} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
      {fade === "barba" && <path d="M62 74 Q70 96 86 80 Q90 74 89 68 L84 70 Q76 82 66 72 Z" fill={HAIR} />}
    </svg>
  );
}

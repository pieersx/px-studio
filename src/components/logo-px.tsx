// Marca del estudio: PX dibujado con píxeles, de 7 × 5. El último píxel es el naranja señal.
const FILAS = ["1110101", "1010101", "1110010", "1000101", "1000102"];

export function LogoPX({ className = "h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 7 5" className={className} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      {FILAS.flatMap((fila, y) =>
        [...fila].map((c, x) =>
          c === "0" ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={c === "2" ? "var(--color-signal)" : undefined} />
          ),
        ),
      )}
    </svg>
  );
}

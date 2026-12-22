import Image from "next/image";
import { fotosDePista, nombreDelEvento, noches, type Noche } from "./data";
import { FlyerChico } from "./flyer";

// Cartelera como el muro de una discoteca (decisión 139): los Flyers de cada fecha entre fotos de la pista.
// En celular son 3 columnas (9 cuadros); en PC, 5 (10 cuadros).
const TAMANOS = "(min-width: 1024px) 272px, 33vw";
type Cuadro = { noche: Noche } | (typeof fotosDePista)[number];

const flyer = (i: number): Cuadro => ({ noche: noches[i] });
const cuadros: Cuadro[] = [
  flyer(0),
  fotosDePista[0],
  flyer(1),
  fotosDePista[1],
  flyer(2),
  fotosDePista[2],
  flyer(3),
  fotosDePista[3],
  fotosDePista[4],
  fotosDePista[5],
];

export function Cartelera({ elegida, onElegir }: { elegida: Noche; onElegir: (n: Noche) => void }) {
  return (
    <ul className="grid grid-cols-3 gap-[3px] lg:grid-cols-5 lg:gap-1.5">
      {cuadros.map((c, i) =>
        "noche" in c ? (
          <li key={c.noche.id} className="relative">
            <button
              type="button"
              aria-label={`Ver ${nombreDelEvento(c.noche)}, ${c.noche.fecha}`}
              aria-pressed={c.noche.id === elegida.id}
              onClick={() => onElegir(c.noche)}
              className="cuadro group block w-full overflow-hidden text-left"
            >
              <span className="block transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                <FlyerChico noche={c.noche} sizes={TAMANOS} />
              </span>
            </button>
          </li>
        ) : (
          <li key={c.foto} className={`relative aspect-[4/5] overflow-hidden ${i === cuadros.length - 1 ? "hidden lg:block" : ""}`}>
            <Image src={c.foto} alt={c.alt} fill sizes={TAMANOS} className="object-cover" />
          </li>
        ),
      )}
    </ul>
  );
}

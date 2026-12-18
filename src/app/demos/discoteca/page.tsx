import { NOCHE_INICIAL, noches } from "./data";
import { PaginaDiscoteca, metadataDe } from "./pagina";

const noche = noches.find((n) => n.id === NOCHE_INICIAL)!;

export const metadata = metadataDe(noche);

export default function Page() {
  return <PaginaDiscoteca noche={noche} />;
}

import { notFound } from "next/navigation";
import { nochePorSlug, noches } from "../data";
import { PaginaDiscoteca, metadataDe } from "../pagina";

type Props = { params: Promise<{ evento: string }> };

export function generateStaticParams() {
  return noches.map((n) => ({ evento: n.slug }));
}

export async function generateMetadata({ params }: Props) {
  const noche = nochePorSlug((await params).evento);
  return noche ? metadataDe(noche) : {};
}

export default async function Page({ params }: Props) {
  const noche = nochePorSlug((await params).evento);
  if (!noche) notFound();
  return <PaginaDiscoteca noche={noche} />;
}

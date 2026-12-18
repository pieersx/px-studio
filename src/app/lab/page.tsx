import Link from "next/link";

const direcciones = [
  { href: "/lab/a", nombre: "Flyer vivo", idea: "El cartel chicha de Lima, impreso tinta por tinta. Lo tocas y se mueve.", fondo: "#000", tinta: "#FFE600", clase: "text-[56px] font-black uppercase leading-[0.85] tracking-tight" },
  { href: "/lab/b", nombre: "Editorial nocturno", idea: "Barranco a la una de la mañana. Luz de farol, foto grande, frases cortas.", fondo: "#0F1B3D", tinta: "#F4A640", clase: "font-serif text-[48px] leading-[0.95]" },
];

export default function Lab() {
  return (
    <main className="min-h-svh bg-[#f3efe6] px-5 py-12 text-[#141310]">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-[28px] font-semibold">Elige una dirección para Órbita</h1>
        <p className="mt-2 text-[16px] text-[#55524a]">Ábrelas en tu celular. Cada una tiene el inicio y la Entrada.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {direcciones.map((d, i) => (
            <Link key={d.href} href={d.href} className="group block overflow-hidden rounded-[28px] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#141310]" style={{ background: d.fondo, color: d.tinta }}>
              <div className="flex aspect-[4/5] flex-col justify-between p-6">
                <span className="text-[15px] font-medium opacity-80">Dirección {i === 0 ? "A" : "B"}</span>
                <span className={`${d.clase} transition-transform duration-500 group-hover:-translate-y-1`}>{d.nombre}</span>
                <span className="text-[15px] leading-snug text-white/85">{d.idea}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

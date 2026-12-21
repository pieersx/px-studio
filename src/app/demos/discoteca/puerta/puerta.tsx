"use client";

import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useLive } from "@/components/demos/live";
import { C, KEY, KEY_USADOS, NOCHE_INICIAL, nombreDelEvento, noches, textoSobre, type Noche, type PaseUsado, type Venta } from "../data";
import { ChipsDeEvento } from "../chips";
import { horaDeVenta } from "../cuentas";
import { cubreElPase, todasLasVentas, validarPase, type ResultadoPuerta } from "../puerta";

/** Lo que el portero lee de un vistazo: el color, una palabra y el detalle. Verde si pasa; rojo en los demás casos. */
function textosDe(r: ResultadoPuerta): { palabra: string; detalle: string; pasa: boolean } {
  switch (r.resultado) {
    case "valido":
      return { palabra: "Válido", detalle: cubreElPase(r.venta), pasa: true };
    case "usado":
      return { palabra: "Ya usado", detalle: `Este Pase entró a las ${r.hora}`, pasa: false };
    case "otroEvento":
      return { palabra: "Otra noche", detalle: `Este Pase es para ${nombreDelEvento(r.noche)}, ${r.noche.fecha}`, pasa: false };
    case "noExiste":
      return { palabra: "No existe", detalle: "Ese código no es de ningún Pase. Revisa que esté bien escrito.", pasa: false };
  }
}

// El Modo puerta valida un Evento a la vez, elegido con sus chips; por defecto, el inicial.
export function PuertaDiscoteca() {
  const ventas = useLive<Venta>(KEY);
  const usados = useLive<PaseUsado>(KEY_USADOS);
  const [noche, setNoche] = useState<Noche>(() => noches.find((n) => n.id === NOCHE_INICIAL)!);
  const [resultado, setResultado] = useState<ResultadoPuerta | null>(null);
  const [codigo, setCodigo] = useState("");
  const campo = useRef<HTMLInputElement>(null);

  function validar(e: FormEvent) {
    e.preventDefault();
    const porId = Object.fromEntries(usados.items.map((u) => [u.id, u.hora]));
    const r = validarPase(codigo, noche, todasLasVentas(ventas.items, porId));
    // Un Pase bueno queda marcado como usado en ese mismo momento: nadie entra dos veces con el mismo QR.
    if (r.resultado === "valido") usados.add({ id: r.venta.id, hora: horaDeVenta(new Date()) });
    setResultado(r);
    setCodigo("");
    campo.current?.focus();
  }

  const texto = resultado && textosDe(resultado);
  return (
    <div
      className="min-h-screen font-[family-name:var(--font-general)]"
      style={
        { background: C.bg, color: C.fg, "--acento": noche.tinta.titulo, "--acento-fg": textoSobre(noche.tinta.titulo) } as CSSProperties
      }
    >
      <div className="mx-auto max-w-2xl px-5 py-8">
        <p className="text-[15px]" style={{ color: C.mute }}>
          Modo puerta · {nombreDelEvento(noche)}
        </p>
        <h1 className="mt-1 font-display text-[34px] leading-none uppercase">Valida el Pase</h1>

        <div className="mt-6">
          <ChipsDeEvento
            elegida={noche}
            onElegir={(n) => {
              setNoche(n);
              setResultado(null);
            }}
          />
        </div>

        <form onSubmit={validar} className="mt-6 flex gap-3">
          <label htmlFor="codigo-pase" className="sr-only">
            Código del Pase
          </label>
          <input
            id="codigo-pase"
            ref={campo}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="ORB-XXXXX"
            className="min-h-14 min-w-0 flex-1 rounded-2xl border bg-transparent px-4 font-mono text-[15px] uppercase placeholder:normal-case"
            style={{ borderColor: C.line }}
          />
          <button
            type="submit"
            className="min-h-14 shrink-0 rounded-2xl px-6 text-[15px] font-semibold"
            style={{ background: "var(--acento)", color: "var(--acento-fg)" }}
          >
            Validar
          </button>
        </form>

        {/* Región viva: el lector de pantalla anuncia cada resultado nuevo. Siempre está en la página para que se anuncie. */}
        <div role="status" aria-live="polite" className="mt-6">
          {texto && (
            <section
              className="rounded-3xl p-6 text-center"
              style={{ background: texto.pasa ? C.verde : C.rojo, color: C.bg }}
              data-resultado={resultado.resultado}
            >
              <p className="font-display text-[34px] leading-none uppercase">{texto.palabra}</p>
              <p className="mt-3 text-[15px] font-semibold">{texto.detalle}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

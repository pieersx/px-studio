"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useLive } from "@/components/demos/live";
import { C, KEY, KEY_USADOS, NOCHE_INICIAL, nombreDelEvento, noches, textoSobre, type Noche, type PaseUsado, type Venta } from "../data";
import { ChipsDeEvento } from "../chips";
import { mensajeDeFalla, motivoDeFalla } from "../camara";
import { horaDeVenta } from "../cuentas";
import type { Lector } from "../lector";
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

/** Lo que dura el resultado en pantalla antes de que la cámara vuelva a leer. */
const PAUSA_TRAS_LEER_MS = 3000;

// El Modo puerta valida un Evento a la vez, elegido con sus chips; por defecto, el inicial.
export function PuertaDiscoteca() {
  const ventas = useLive<Venta>(KEY);
  const usados = useLive<PaseUsado>(KEY_USADOS);
  const [noche, setNoche] = useState<Noche>(() => noches.find((n) => n.id === NOCHE_INICIAL)!);
  const [resultado, setResultado] = useState<ResultadoPuerta | null>(null);
  const [codigo, setCodigo] = useState("");
  const campo = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const lector = useRef<Lector | null>(null);
  const reanudacion = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [camara, setCamara] = useState<"cerrada" | "abriendo" | "abierta">("cerrada");
  const [falla, setFalla] = useState<string | null>(null);
  const zonaResultado = useRef<HTMLDivElement>(null);
  const enPantalla = useRef(true);

  // En un celular con la cámara abierta el resultado cae bajo el borde: se trae a la vista.
  useEffect(() => {
    if (resultado) zonaResultado.current?.scrollIntoView({ block: "nearest" });
  }, [resultado]);

  // Un Pase bueno queda marcado como usado en ese mismo momento: nadie entra dos veces con el mismo QR.
  function validarCodigo(escrito: string) {
    const porId = Object.fromEntries(usados.items.map((u) => [u.id, u.hora]));
    const r = validarPase(escrito, noche, todasLasVentas(ventas.items, porId));
    if (r.resultado === "valido") usados.add({ id: r.venta.id, hora: horaDeVenta(new Date()) });
    setResultado(r);
  }

  function validar(e: FormEvent) {
    e.preventDefault();
    validarCodigo(codigo);
    setCodigo("");
    campo.current?.focus();
  }

  // El lector vive fuera de React y se creó con la primera versión de `validarCodigo`: siempre llama a la última.
  const ultimaValidacion = useRef(validarCodigo);
  useEffect(() => {
    ultimaValidacion.current = validarCodigo;
  });

  function apagarCamara() {
    clearTimeout(reanudacion.current);
    lector.current?.cerrar();
    lector.current = null;
    setCamara("cerrada");
  }

  async function abrirCamara() {
    setCamara("abriendo");
    setFalla(null);
    try {
      // La librería de QR y la cámara se piden solo aquí: la portada de Órbita no las carga.
      const { abrirLector } = await import("../lector");
      if (!enPantalla.current) return;
      const abierto = await abrirLector(video.current!, (texto) => {
        ultimaValidacion.current(texto);
        // El resultado se queda en pantalla un momento con la cámara quieta; después vuelve a leer.
        lector.current?.pausar();
        reanudacion.current = setTimeout(() => lector.current?.reanudar(), PAUSA_TRAS_LEER_MS);
      });
      // El portero pudo salir mientras la cámara abría: la limpieza ya pasó y hay que apagarla aquí.
      if (!enPantalla.current) return abierto.cerrar();
      lector.current = abierto;
      setCamara("abierta");
    } catch (error) {
      lector.current?.cerrar();
      lector.current = null;
      setCamara("cerrada");
      setFalla(mensajeDeFalla(motivoDeFalla(error)));
      campo.current?.focus();
    }
  }

  // Al salir de la pantalla la cámara se apaga: no queda encendida en segundo plano.
  useEffect(() => {
    enPantalla.current = true;
    return () => {
      enPantalla.current = false;
      clearTimeout(reanudacion.current);
      lector.current?.cerrar();
    };
  }, []);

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

        <div className="mt-6">
          <button
            type="button"
            onClick={camara === "cerrada" ? abrirCamara : apagarCamara}
            disabled={camara === "abriendo"}
            className="min-h-14 w-full rounded-2xl border text-[15px] font-semibold disabled:opacity-60"
            style={{ borderColor: C.line }}
          >
            {camara === "cerrada" ? "Escanear con la cámara" : camara === "abriendo" ? "Abriendo la cámara…" : "Cerrar la cámara"}
          </button>
          {falla && (
            <p role="alert" className="mt-3 text-[15px]" style={{ color: C.rojo }}>
              {falla}
            </p>
          )}
          {/* Siempre montado: el lector necesita el <video> antes de que la cámara se abra. */}
          <video
            ref={video}
            playsInline
            muted
            aria-label="Cámara para leer el QR del Pase"
            className={camara !== "cerrada" ? "mt-3 h-56 w-full rounded-3xl object-cover" : "hidden"}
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
        <div ref={zonaResultado} role="status" aria-live="polite" className="mt-6">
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

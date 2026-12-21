"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Check, CreditCard, Loader2, Lock, Smartphone, X } from "lucide-react";

// Pago de prueba con la misma experiencia que una pasarela real (Yape con código o tarjeta).
// No cobra nada: en un Cliente real se reemplaza por Mercado Pago o Culqi (ver ADR 0003).

export type Tema = { bg: string; fg: string; accent: string; accentFg: string; muted: string; line: string };

type Estado = "form" | "procesando" | "aprobado";

export function PagoSimulado({
  open,
  monto,
  concepto,
  tema,
  onClose,
  onAprobado,
}: {
  open: boolean;
  monto: number;
  concepto: string;
  tema: Tema;
  onClose: () => void;
  onAprobado: (metodo: "Yape" | "Tarjeta") => void;
}) {
  const [metodo, setMetodo] = useState<"Yape" | "Tarjeta">("Yape");
  const [estado, setEstado] = useState<Estado>("form");
  const [cel, setCel] = useState("");
  const [codigo, setCodigo] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const valido = metodo === "Yape" ? cel.replace(/\D/g, "").length === 9 && codigo.length === 6 : tarjeta.replace(/\D/g, "").length >= 15;

  // Foco al abrir (accesibilidad de diálogos), salvo que ya haya foco dentro: si no, el foco le saltaría de un campo
  // al método de pago a mitad de lo que escribe quien paga (en WebKit eso borraba el celular, #35).
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      const d = dialogRef.current;
      if (d && !d.contains(document.activeElement)) d.querySelector<HTMLElement>("[role=radio]")?.focus();
    }, 50);
    return () => clearTimeout(t);
  }, [open]);

  // Escape cierra, salvo mientras procesa.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && estado !== "procesando" && cerrar();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function cerrar() {
    setEstado("form");
    setCodigo("");
    onClose();
  }

  function pagar() {
    setEstado("procesando");
    setTimeout(() => {
      setEstado("aprobado");
      setTimeout(() => {
        onAprobado(metodo);
        setEstado("form");
        setCodigo("");
      }, 1100);
    }, 1400);
  }

  const input = "w-full rounded-xl border bg-transparent px-4 py-3 text-[16px] outline-none transition-colors tabular-nums";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-end bg-black/60 sm:place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => estado === "form" && cerrar()}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] p-6 sm:rounded-[28px]"
            style={{ background: tema.bg, color: tema.fg }}
          >
            {estado === "aprobado" ? (
              <div className="py-10 text-center" role="status">
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 14 }}
                  className="mx-auto grid size-16 place-items-center rounded-full"
                  style={{ background: tema.accent, color: tema.accentFg }}
                >
                  <Check className="size-8" aria-hidden />
                </motion.span>
                <p className="mt-5 text-[22px] font-semibold">Pago aprobado</p>
                <p className="mt-1 text-[14px]" style={{ color: tema.muted }}>
                  S/ {monto.toFixed(2)} · {metodo}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-semibold tracking-[0.14em] uppercase" style={{ color: tema.muted }}>
                      Pago de prueba · no se cobra
                    </p>
                    <h2 id={titleId} className="mt-1 text-[24px] font-semibold">
                      Pagar S/ {monto.toFixed(2)}
                    </h2>
                    <p className="text-[14px]" style={{ color: tema.muted }}>
                      {concepto}
                    </p>
                  </div>
                  <button
                    aria-label="Cerrar pago"
                    onClick={cerrar}
                    disabled={estado === "procesando"}
                    className="grid size-11 shrink-0 place-items-center rounded-full"
                    style={{ background: tema.line }}
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Método de pago">
                  {(
                    [
                      ["Yape", Smartphone],
                      ["Tarjeta", CreditCard],
                    ] as const
                  ).map(([m, Icon]) => (
                    <button
                      key={m}
                      role="radio"
                      aria-checked={metodo === m}
                      onClick={() => setMetodo(m)}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 text-[15px] font-semibold transition-colors"
                      style={{ borderColor: metodo === m ? tema.accent : tema.line }}
                    >
                      <Icon className="size-4" aria-hidden /> {m}
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-2">
                  {metodo === "Yape" ? (
                    <>
                      <label className="block text-[13px] font-medium" style={{ color: tema.muted }}>
                        Celular Yape
                        <input
                          className={`${input} mt-1`}
                          style={{ borderColor: tema.line, color: tema.fg }}
                          inputMode="numeric"
                          autoComplete="tel-national"
                          placeholder="9XX XXX XXX"
                          value={cel}
                          onChange={(e) => setCel(e.target.value.replace(/[^\d ]/g, "").slice(0, 11))}
                        />
                      </label>
                      <label className="block text-[13px] font-medium" style={{ color: tema.muted }}>
                        Código de aprobación (en tu app Yape)
                        <input
                          className={`${input} mt-1 tracking-[0.4em]`}
                          style={{ borderColor: tema.line, color: tema.fg }}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          placeholder="••••••"
                          value={codigo}
                          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        />
                      </label>
                      <p className="text-[12px]" style={{ color: tema.muted }}>
                        Para probar: cualquier celular de 9 dígitos y cualquier código de 6.
                      </p>
                    </>
                  ) : (
                    <>
                      <label className="block text-[13px] font-medium" style={{ color: tema.muted }}>
                        Número de tarjeta
                        <input
                          className={`${input} mt-1`}
                          style={{ borderColor: tema.line, color: tema.fg }}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="4111 1111 1111 1111"
                          value={tarjeta}
                          onChange={(e) =>
                            setTarjeta(
                              e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 16)
                                .replace(/(\d{4})(?=\d)/g, "$1 "),
                            )
                          }
                        />
                      </label>
                      <p className="text-[12px]" style={{ color: tema.muted }}>
                        Para probar: 4111 1111 1111 1111 (tarjeta de prueba).
                      </p>
                    </>
                  )}
                </div>

                <button
                  onClick={pagar}
                  disabled={!valido || estado === "procesando"}
                  className="mt-5 flex min-h-13 w-full items-center justify-center gap-2 rounded-full py-4 text-[16px] font-semibold transition-opacity disabled:opacity-40"
                  style={{ background: tema.accent, color: tema.accentFg }}
                >
                  {estado === "procesando" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden /> Procesando…
                    </>
                  ) : (
                    <>
                      <Lock className="size-4" aria-hidden /> Pagar S/ {monto.toFixed(2)}
                    </>
                  )}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

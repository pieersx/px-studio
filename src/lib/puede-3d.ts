/** Si vale la pena descargar un 3D en este equipo: ni lento, ni con ahorro de datos, ni con movimiento reducido. */
export function puede3D() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !n.connection?.saveData &&
    (n.deviceMemory ?? 8) >= 4 &&
    (n.hardwareConcurrency ?? 8) >= 4
  );
}

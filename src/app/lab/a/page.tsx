import { generalSans, tanker } from "./fuentes";
import { Cartel, EntradaA } from "./cartel";
import "./a.css";

export default function DireccionA() {
  return (
    <main className={`${tanker.variable} ${generalSans.variable} font-[family-name:var(--font-general)]`}>
      <Cartel />
      <EntradaA />
    </main>
  );
}

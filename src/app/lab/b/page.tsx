import { gambetta, gambettaCursiva, generalSans } from "./fuentes";
import { Nocturno } from "./nocturno";
import "./b.css";

export default function DireccionB() {
  return (
    <main className={`${gambetta.variable} ${gambettaCursiva.variable} ${generalSans.variable} font-[family-name:var(--font-general)]`}>
      <Nocturno />
    </main>
  );
}

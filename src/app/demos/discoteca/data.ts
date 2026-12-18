// Datos de ejemplo de la Demo de discoteca. En un Cliente real los Cupos y Entradas vienen de la base de datos.

export const C = { bg: "#0A0A0B", card: "#141416", line: "#2A2A2E", fg: "#F4F4F0", mute: "#A1A1A8", lime: "#D7FF3A", pink: "#FF3DA5" };

export type Etapa = { id: string; name: string; price: number; estado: "agotada" | "activa" | "proxima" };

// Precio por etapas: crea urgencia sin mentir, porque cada etapa tiene un cupo real.
export const etapas: Etapa[] = [
  { id: "pre", name: "Preventa", price: 25, estado: "agotada" },
  { id: "gen", name: "General", price: 35, estado: "activa" },
  { id: "puerta", name: "En puerta", price: 45, estado: "proxima" },
];

export const CUPO_GENERAL = 60;
export const VENDIDAS_GENERAL = 42; // ya vendidas antes de que llegue el Usuario final

export type BoxPlan = { id: string; name: string; price: number; personas: number; incluye: string[]; total: number; vendidos: number; destacado?: boolean };

export const boxes: BoxPlan[] = [
  { id: "silver", name: "Silver", price: 350, personas: 6, incluye: ["1 botella de ron", "6 entradas", "Mixers ilimitados"], total: 8, vendidos: 5 },
  { id: "gold", name: "Gold", price: 600, personas: 10, incluye: ["2 botellas premium", "10 entradas", "Mesa frente a la cabina"], total: 6, vendidos: 4, destacado: true },
  { id: "black", name: "Black", price: 1100, personas: 15, incluye: ["Botella de champagne + 2 premium", "15 entradas", "Ingreso por puerta VIP", "Host personal"], total: 2, vendidos: 1 },
];

export const proximos = [
  { id: "e2", fecha: "Vie 26 DIC", name: "Reggaetón Old School", dj: "DJ Kairo", img: "/demos/discoteca/pista.webp" },
  { id: "e3", fecha: "Mié 31 DIC", name: "Año Nuevo · Countdown", dj: "Line-up sorpresa", img: "/demos/discoteca/luces.webp" },
  { id: "e4", fecha: "Sáb 3 ENE", name: "Techno Room", dj: "Valeria K", img: "/demos/discoteca/bola.webp" },
];

export type Venta = { id: string; hora: string; tipo: "entrada" | "box"; detalle: string; cantidad: number; total: number; metodo: string; cliente: string; live?: boolean };

export const KEY = "px-demo-discoteca-ventas";

export const seed: Venta[] = [
  { id: "S1", hora: "18:02", tipo: "entrada", detalle: "General", cantidad: 4, total: 140, metodo: "Yape", cliente: "Camila R." },
  { id: "S2", hora: "18:15", tipo: "box", detalle: "Box Gold", cantidad: 1, total: 600, metodo: "Tarjeta", cliente: "Luis F." },
  { id: "S3", hora: "18:31", tipo: "entrada", detalle: "General", cantidad: 2, total: 70, metodo: "Yape", cliente: "Andrea P." },
  { id: "S4", hora: "18:47", tipo: "box", detalle: "Box Silver", cantidad: 1, total: 350, metodo: "Yape", cliente: "Grupo Sebas" },
];

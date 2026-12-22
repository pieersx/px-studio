// Datos de ejemplo de la Demo de barbería. En un Cliente real vienen de la base de datos.

// Verde de botella de loción, porcelana de lavatorio y mostaza. Los textos `humo` y `niebla` son los secundarios sobre claro y oscuro.
export const C = {
  botella: "#0E2B25",
  botella2: "#1B4038",
  porcelana: "#F0F3EE",
  blanco: "#FFFFFF",
  tinta: "#10201C",
  humo: "#52605A",
  niebla: "#B3C6BD",
  linea: "#CFD8D0",
  mostaza: "#F2B632",
};

export type Fade = "taper" | "low" | "mid" | "burst" | "crop" | "mullet" | "buzz" | "diseno" | "barba";

export type Corte = { id: Fade; name: string; desc: string; min: number; price: number; alt: string; top?: boolean };

export const cortes: Corte[] = [
  {
    id: "taper",
    name: "Taper fade",
    desc: "Degradado solo en patillas y nuca. Limpio y discreto.",
    min: 45,
    price: 35,
    alt: "Taper fade visto de perfil: rizos arriba y degradado en la patilla",
    top: true,
  },
  {
    id: "low",
    name: "Low fade",
    desc: "Degradado bajo que nace sobre la oreja.",
    min: 45,
    price: 35,
    alt: "Low fade visto de perfil mientras el barbero marca la línea con la máquina",
  },
  {
    id: "mid",
    name: "Mid fade",
    desc: "Degradado a media altura, más contraste.",
    min: 50,
    price: 38,
    alt: "Mid fade con el degradado a media altura, todavía con el peine en la mano",
  },
  {
    id: "burst",
    name: "Burst fade",
    desc: "Degradado en media luna alrededor de la oreja.",
    min: 50,
    price: 40,
    alt: "Burst fade: degradado en media luna alrededor de la oreja y rizos arriba",
  },
  {
    id: "crop",
    name: "French crop",
    desc: "Flequillo texturizado con mid fade.",
    min: 50,
    price: 40,
    alt: "French crop con flequillo texturizado, visto de perfil",
  },
  {
    id: "mullet",
    name: "Mullet moderno",
    desc: "Largo atrás, burst a los lados.",
    min: 60,
    price: 45,
    alt: "Mullet moderno: corto a los lados y largo en la nuca",
  },
  {
    id: "buzz",
    name: "Buzz cut",
    desc: "Corto parejo a máquina, cero mantenimiento.",
    min: 30,
    price: 25,
    alt: "Buzz cut parejo, visto desde atrás",
  },
  {
    id: "diseno",
    name: "Diseño freestyle",
    desc: "Líneas a navaja sobre tu fade.",
    min: 60,
    price: 50,
    alt: "Diseño freestyle: líneas a navaja sobre el degradado",
  },
  {
    id: "barba",
    name: "Corte + barba",
    desc: "Low fade, perfilado de barba y toalla caliente.",
    min: 70,
    price: 55,
    alt: "Corte con barba, perfilada a tijera por el barbero",
  },
];

export const fotoCorte = (id: Fade) => `/demos/barberia/${id}.webp`;

export const barberos = [
  {
    id: "kevin",
    name: "Kevin",
    spec: "Fades y taper",
    years: 7,
    foto: "/demos/barberia/kevin-retrato.webp",
    cara: "/demos/barberia/kevin-cara.webp",
    alt: "Kevin de delantal, mirando a la cámara",
  },
  {
    id: "jose",
    name: "José",
    spec: "Clásicos y tijera",
    years: 12,
    foto: "/demos/barberia/jose.webp",
    cara: "/demos/barberia/jose-cara.webp",
    alt: "José, de sombrero y tirantes, terminando un corte a tijera",
  },
  {
    id: "andre",
    name: "André",
    spec: "Diseños y barba",
    years: 5,
    foto: "/demos/barberia/andre.webp",
    cara: "/demos/barberia/andre-cara.webp",
    alt: "André definiendo los rizos de un cliente",
  },
];

export const horas = ["10:00", "10:45", "11:30", "12:15", "14:00", "14:45", "15:30", "16:15", "17:00", "17:45", "18:30", "19:15"];

// Ocupados de ejemplo, deterministas para que el servidor y el navegador coincidan.
export const ocupado = (barbero: string, dia: number, h: string) =>
  (barbero.length * 7 + dia * 3 + h.charCodeAt(1) + h.charCodeAt(3)) % 4 === 0;

export type Cita = {
  id: string;
  corte: string;
  barbero: string;
  dia: string;
  hora: string;
  cliente: string;
  precio: number;
  adelanto: boolean;
  live?: boolean;
};

export const KEY = "px-demo-barberia-citas";

export const seed: Cita[] = [
  { id: "S1", corte: "Taper fade", barbero: "kevin", dia: "Hoy", hora: "10:00", cliente: "Diego A.", precio: 35, adelanto: true },
  { id: "S2", corte: "Corte + barba", barbero: "jose", dia: "Hoy", hora: "10:45", cliente: "Martín L.", precio: 55, adelanto: false },
  { id: "S3", corte: "Low fade", barbero: "andre", dia: "Hoy", hora: "11:30", cliente: "Renzo C.", precio: 35, adelanto: false },
  { id: "S4", corte: "Mullet moderno", barbero: "kevin", dia: "Hoy", hora: "14:00", cliente: "Bruno S.", precio: 45, adelanto: true },
  { id: "S5", corte: "Diseño freestyle", barbero: "andre", dia: "Hoy", hora: "15:30", cliente: "Joaquín T.", precio: 50, adelanto: true },
  { id: "S6", corte: "Buzz cut", barbero: "jose", dia: "Hoy", hora: "17:00", cliente: "Piero M.", precio: 25, adelanto: false },
];

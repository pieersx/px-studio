// Datos de ejemplo de la Demo insignia (Órbita, ficticia). En un Cliente real vienen de la base de datos.
// Artistas ficticios: no se usan nombres reales sin permiso (decisión 56).

// Colores de Órbita sobre negro puro: cada noche pinta su portada con uno.
export const C = {
  bg: "#000000",
  card: "#121212",
  line: "#2B2B2B",
  fg: "#FFFFFF",
  mute: "#B5B5B5",
  amarillo: "#FFE600",
  fucsia: "#FF2E93",
  verde: "#19E07A",
  naranja: "#FF6A13",
  cian: "#21D4FD",
  rojo: "#FF5A5A",
  // Alias que usa la Vista del dueño.
  lime: "#FFE600",
  pink: "#FF2E93",
};

/** titulo: color principal del flyer, que pinta la página (botones, cupos, hojas, Pase). banda: segundo color (fecha, precio del flyer, VIP). */
export type Tinta = { titulo: string; banda: string };

/** El tipo de una Entrada. No confundir con TipoVenta: lo que se vendió, una Entrada o un Box. */
export type TipoEntrada = "general" | "vip";

/** Precio y Cupo de un tipo de Entrada en un Evento. Lo vendido sale de las ventas (cuentas.ts). */
export type CupoEntrada = { precio: number; cupo: number };

/** Lo que cambia entre General y VIP: nombre en pantalla y en la Venta, color de su Cupo y su nota. */
export const tiposDeEntrada: Record<TipoEntrada, { nombre: string; tinta: keyof Tinta; nota: string }> = {
  general: { nombre: "General", tinta: "titulo", nota: "Entras hasta la 1 a. m." },
  vip: { nombre: "VIP", tinta: "banda", nota: "Con pulsera y zona elevada." },
};

export const TIPOS_DE_ENTRADA = Object.keys(tiposDeEntrada) as TipoEntrada[];

export type Noche = {
  id: string;
  /** Parte final del link del Evento: /demos/discoteca/<slug>. */
  slug: string;
  /** Arte del Flyer: foto real con el nombre del Evento en su propia letra (scripts/orbita-flyers.mjs). */
  foto: string;
  /** La misma foto sin letras, para el Pase. */
  escena: string;
  /** La misma foto en miniatura y desenfocada, para el fondo de la portada. */
  fondo: string;
  chip: string;
  fecha: string;
  hora: string;
  titulo: [string, string];
  genero: string;
  lineup: { rol: string; quien: string }[];
  tinta: Tinta;
} & Record<TipoEntrada, CupoEntrada>;

export const noches: Noche[] = [
  {
    id: "perreo",
    slug: "perreo-navideno",
    foto: "/demos/discoteca/arte-perreo.webp",
    escena: "/demos/discoteca/escena-perreo.webp",
    fondo: "/demos/discoteca/fondo-perreo.webp",
    chip: "Vie 25",
    fecha: "Viernes 25 de diciembre",
    hora: "11 p. m.",
    titulo: ["PERREO", "NAVIDEÑO"],
    genero: "Reggaetón de antes y de ahora",
    lineup: [
      { rol: "Invitado", quien: "DJ Kairo" },
      { rol: "En vivo", quien: "Los Pibes del Rímac" },
    ],
    tinta: { titulo: "#19E07A", banda: "#FF6A13" },
    general: { precio: 35, cupo: 60 },
    vip: { precio: 60, cupo: 20 },
  },
  {
    id: "neon",
    slug: "noche-neon",
    foto: "/demos/discoteca/arte-neon.webp",
    escena: "/demos/discoteca/escena-neon.webp",
    fondo: "/demos/discoteca/fondo-neon.webp",
    chip: "Sáb 26",
    fecha: "Sábado 26 de diciembre",
    hora: "11 p. m.",
    titulo: ["NOCHE", "NEÓN"],
    genero: "Reggaetón, guaracha y electrónica",
    lineup: [
      { rol: "Cierra la noche", quien: "DJ Mateo Ríos" },
      { rol: "Abre la pista", quien: "Valeria K" },
    ],
    tinta: { titulo: "#FF2E93", banda: "#FFE600" },
    general: { precio: 35, cupo: 60 },
    vip: { precio: 60, cupo: 20 },
  },
  {
    id: "anio",
    slug: "ano-nuevo",
    foto: "/demos/discoteca/arte-anio.webp",
    escena: "/demos/discoteca/escena-anio.webp",
    fondo: "/demos/discoteca/fondo-anio.webp",
    chip: "Jue 31",
    fecha: "Jueves 31 de diciembre",
    hora: "10 p. m.",
    titulo: ["AÑO", "NUEVO"],
    genero: "Cumbia, salsa y conteo a medianoche",
    lineup: [
      { rol: "Orquesta en vivo", quien: "Cumbia Sideral" },
      { rol: "Hasta el amanecer", quien: "Valeria K y DJ Kairo" },
    ],
    tinta: { titulo: "#FFE600", banda: "#21D4FD" },
    general: { precio: 80, cupo: 120 },
    vip: { precio: 140, cupo: 30 },
  },
  {
    id: "salsa",
    slug: "salsa-brava",
    foto: "/demos/discoteca/arte-salsa.webp",
    escena: "/demos/discoteca/escena-salsa.webp",
    fondo: "/demos/discoteca/fondo-salsa.webp",
    chip: "Sáb 9",
    fecha: "Sábado 9 de enero",
    hora: "10 p. m.",
    titulo: ["SALSA", "BRAVA"],
    genero: "Salsa dura y timba",
    lineup: [
      { rol: "Orquesta en vivo", quien: "La Sabrosura del Callao" },
      { rol: "En las tornamesas", quien: "DJ Moncho Ruiz" },
    ],
    tinta: { titulo: "#FF6A13", banda: "#FFE600" },
    general: { precio: 30, cupo: 60 },
    vip: { precio: 55, cupo: 20 },
  },
];

/** Fotos de la pista que se mezclan con los Flyers en la cartelera. */
export const fotosDePista = [
  { foto: "/demos/discoteca/pista-cantando.webp", alt: "Una chica canta con los brazos arriba en medio de la pista" },
  { foto: "/demos/discoteca/pista-amigos.webp", alt: "Cuatro amigos posan bajo la luz fucsia" },
  { foto: "/demos/discoteca/pista-bengalas.webp", alt: "Botellas con bengalas en alto entre la gente" },
  { foto: "/demos/discoteca/pista-baile.webp", alt: "Una chica baila de espaldas bajo luces celestes" },
  { foto: "/demos/discoteca/pista-dj.webp", alt: "El DJ mezcla en la cabina, a contraluz de los neones" },
  { foto: "/demos/discoteca/pista-amigas.webp", alt: "Dos amigas sonríen con un trago en la mano" },
];

/** Datos del local, de ejemplo: ni la dirección ni el usuario de Instagram existen (decisión 142). */
export const local = {
  direccion: "Jr. La Órbita 123, Barranco",
  referencia: "A dos cuadras de la plaza, con paradero de taxis en la puerta",
  mapa: "https://www.google.com/maps/search/?api=1&query=Plaza+de+Barranco+Lima",
  instagram: "@orbita.ejemplo",
  horario: [
    { dia: "Viernes y sábados", horas: "De 10 p. m. a 5 a. m." },
    { dia: "Víspera de feriado", horas: "De 10 p. m. a 6 a. m." },
    { dia: "Boxes", horas: "Se guardan hasta las 12:30 a. m." },
  ],
  ingreso: ["Mayores de 18 años, con DNI físico", "Tu Pase con QR, en el celular o impreso", "La Entrada General vale hasta la 1 a. m."],
};

export const NOCHE_INICIAL = "neon";

export const nochePorSlug = (slug: string) => noches.find((n) => n.slug === slug);

/** El nombre del Evento como se lee en una frase: "Noche Neón". */
export const nombreDelEvento = (n: Noche) => n.titulo.map((p) => p.charAt(0) + p.slice(1).toLowerCase()).join(" ");

/** Negro o blanco, el que más contraste tenga sobre el color dado (WCAG). */
export function textoSobre(hex: string) {
  const canal = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
  return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? "#000000" : "#FFFFFF";
}

// ---------- Plano: 12 Boxes en 3 zonas (decisión 39) ----------

export type Nivel = "silver" | "gold" | "black";
export type Zona = "pista" | "mezzanine" | "terraza";
/** Lo que encuadra el Plano: una zona o el local completo. */
export type Encuadre = "todo" | Zona;

// El Box se separa pagando el adelanto por la web; el resto del precio se paga en el local.
// color: el del nivel en el Plano. Ninguno repite el color de un Evento: el Box elegido se pinta con ese (decisión 67).
export const niveles: Record<
  Nivel,
  { nombre: string; precio: number; adelanto: number; personas: number; incluye: string[]; color: string }
> = {
  silver: {
    nombre: "Silver",
    precio: 350,
    adelanto: 100,
    personas: 6,
    incluye: ["1 botella de ron", "6 Entradas", "Mixers sin límite"],
    color: "#E6E6E6",
  },
  gold: {
    nombre: "Gold",
    precio: 600,
    adelanto: 150,
    personas: 10,
    incluye: ["2 botellas premium", "10 Entradas", "Vista a la cabina"],
    color: "#D4AF37",
  },
  black: {
    nombre: "Black",
    precio: 1100,
    adelanto: 300,
    personas: 15,
    incluye: ["Champagne y 2 premium", "15 Entradas", "Ingreso por puerta VIP"],
    color: "#8B5CF6",
  },
};

export const zonas: { id: Zona; nombre: string }[] = [
  { id: "pista", nombre: "Pista" },
  { id: "mezzanine", nombre: "Mezzanine VIP" },
  { id: "terraza", nombre: "Terraza" },
];

// gx, gy: centro del Box en la rejilla isométrica del Plano.
export type Box = { id: string; zona: Zona; nivel: Nivel; gx: number; gy: number };

export const plano: Box[] = [
  { id: "P1", zona: "pista", nivel: "silver", gx: 2.3, gy: 3.2 },
  { id: "P2", zona: "pista", nivel: "silver", gx: 2.3, gy: 5.2 },
  { id: "P3", zona: "pista", nivel: "silver", gx: 2.3, gy: 7.2 },
  { id: "P4", zona: "pista", nivel: "silver", gx: 7.7, gy: 3.2 },
  { id: "P5", zona: "pista", nivel: "silver", gx: 7.7, gy: 5.2 },
  { id: "P6", zona: "pista", nivel: "silver", gx: 7.7, gy: 7.2 },
  { id: "M1", zona: "mezzanine", nivel: "gold", gx: 10.5, gy: 2.6 },
  { id: "M2", zona: "mezzanine", nivel: "gold", gx: 10.5, gy: 4.4 },
  { id: "M3", zona: "mezzanine", nivel: "gold", gx: 10.5, gy: 6.2 },
  { id: "M4", zona: "mezzanine", nivel: "gold", gx: 10.5, gy: 8 },
  { id: "T1", zona: "terraza", nivel: "black", gx: 3.4, gy: 10.6 },
  { id: "T2", zona: "terraza", nivel: "black", gx: 6.6, gy: 10.6 },
];

// ---------- Ventas ----------

/** Lo que se vendió: una o varias Entradas, o un Box. */
export type TipoVenta = "entrada" | "box";

/** total: lo que se pagó por la web. En un Box es su Adelanto; el resto se cobra en el local. */
export type Venta = {
  id: string;
  hora: string;
  tipo: TipoVenta;
  detalle: string;
  cantidad: number;
  total: number;
  metodo: string;
  cliente: string;
  noche: string;
  /** Hecha por el Usuario final en la web de la Demo. */
  live?: boolean;
  /** Simulada en vivo en la Vista del dueño para que la Demo se vea con movimiento (decisión 113). */
  simulada?: boolean;
  /** Cuándo llegó (ms), para ordenar juntas las ventas de la web y las simuladas. */
  momento?: number;
  box?: string;
  /** La hora en que el portero validó su Pase en el Modo puerta ("23:41"); sin ella, el Pase no se ha usado. */
  usada?: string;
};

export const KEY = "px-demo-discoteca-ventas";
/** Los Pases usados: id de la Venta y hora. Van aparte porque las ventas de ejemplo no se guardan, pero su Pase también se valida. */
export const KEY_USADOS = "px-demo-discoteca-pases-usados";
export type PaseUsado = { id: string; hora: string };

// Ventas de ejemplo de cada Evento, hechas antes de que llegue el Usuario final.
// Las Entradas suman lo vendido de cada Cupo; los Boxes son los que el Plano muestra ocupados.
const ejemplo: Record<string, { general: number[]; vip: number[]; boxes: string[] }> = {
  salsa: { general: [10, 8, 6, 10, 9, 8], vip: [10, 6, 4], boxes: ["P4", "P5", "P6", "M1", "M2", "M4"] },
  neon: { general: [4, 2, 6, 8, 10, 4, 2, 6], vip: [4, 6, 4], boxes: ["P2", "P5", "M1", "M3", "T2"] },
  perreo: { general: [6, 4, 10], vip: [2, 3], boxes: ["P6", "M2"] },
  anio: { general: [10, 8, 10, 6, 4], vip: [4, 5], boxes: ["P4", "P5", "M1", "M2", "M3", "T1"] },
};

// Nombres de Usuarios finales de ejemplo.
export const nombres = [
  "Camila R.",
  "Luis F.",
  "Andrea P.",
  "Grupo Sebas",
  "Diego M.",
  "Fiorella T.",
  "Renzo Q.",
  "Mariana L.",
  "Kevin H.",
  "Lucía V.",
  "Jhon C.",
  "Valeria S.",
];

function ventasDeEjemplo(n: Noche): Venta[] {
  const { general, vip, boxes } = ejemplo[n.id];
  const pedidos = [
    ...general.map((cantidad) => ({ tipo: "general" as const, cantidad })),
    ...vip.map((cantidad) => ({ tipo: "vip" as const, cantidad })),
    ...boxes.map((box) => ({ tipo: "box" as const, box })),
  ];
  return pedidos.map((p, i) => {
    const minutos = 17 * 60 + 2 + i * 13;
    const comun = {
      id: `${n.id.toUpperCase()}${i + 1}`,
      hora: `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, "0")}`,
      metodo: i % 3 === 1 ? "Tarjeta" : "Yape",
      cliente: nombres[i % nombres.length],
      noche: n.id,
    };
    if (p.tipo === "box") {
      const nivel = niveles[plano.find((b) => b.id === p.box)!.nivel];
      return { ...comun, tipo: "box", detalle: `Box ${nivel.nombre}`, cantidad: nivel.personas, total: nivel.adelanto, box: p.box };
    }
    return {
      ...comun,
      tipo: "entrada",
      detalle: tiposDeEntrada[p.tipo].nombre,
      cantidad: p.cantidad,
      total: p.cantidad * n[p.tipo].precio,
    };
  });
}

/** Ventas de ejemplo de los 4 Eventos, en el orden en que se hicieron. */
export const ventasEjemplo: Venta[] = noches.flatMap(ventasDeEjemplo);

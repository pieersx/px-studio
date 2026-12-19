// Datos de ejemplo de la Demo insignia (Órbita, ficticia). En un Cliente real vienen de la base de datos.
// Artistas ficticios: no se usan nombres reales sin permiso (decisión 56).

// Colores de Órbita sobre negro puro: cada noche tiñe su flyer y su portada con uno.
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
  // Alias que usa la Vista del dueño.
  lime: "#FFE600",
  pink: "#FF2E93",
};

/** titulo: color que tiñe la foto del flyer y pinta la página (botones, cupos, hojas, Pase). banda: segundo color (fecha, precio del flyer, VIP). */
export type Tinta = { titulo: string; banda: string };

/** El tipo de una Entrada. No confundir con TipoVenta: lo que se vendió, una Entrada o un Box. */
export type TipoEntrada = "general" | "vip";

/** Precio y Cupo de un tipo de Entrada en un Evento. */
export type CupoEntrada = { precio: number; cupo: number; vendidas: number };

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
  /** Foto del flyer ya recortada y teñida (scripts/orbita-fotos.mjs). */
  foto: string;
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
    id: "salsa",
    slug: "salsa-brava",
    foto: "/demos/discoteca/flyer-salsa.webp",
    fondo: "/demos/discoteca/fondo-salsa.webp",
    chip: "Vie 18",
    fecha: "Viernes 18 de diciembre",
    hora: "10 p. m.",
    titulo: ["SALSA", "BRAVA"],
    genero: "Salsa dura y timba",
    lineup: [
      { rol: "Orquesta en vivo", quien: "La Sabrosura del Callao" },
      { rol: "En las tornamesas", quien: "DJ Moncho Ruiz" },
    ],
    tinta: { titulo: "#FF6A13", banda: "#FFE600" },
    general: { precio: 30, cupo: 60, vendidas: 51 },
    vip: { precio: 55, cupo: 20, vendidas: 20 },
  },
  {
    id: "neon",
    slug: "noche-neon",
    foto: "/demos/discoteca/flyer-neon.webp",
    fondo: "/demos/discoteca/fondo-neon.webp",
    chip: "Sáb 19",
    fecha: "Sábado 19 de diciembre",
    hora: "11 p. m.",
    titulo: ["NOCHE", "NEÓN"],
    genero: "Reggaetón, guaracha y electrónica",
    lineup: [
      { rol: "Cierra la noche", quien: "DJ Mateo Ríos" },
      { rol: "Abre la pista", quien: "Valeria K" },
    ],
    tinta: { titulo: "#FF2E93", banda: "#FFE600" },
    general: { precio: 35, cupo: 60, vendidas: 42 },
    vip: { precio: 60, cupo: 20, vendidas: 14 },
  },
  {
    id: "perreo",
    slug: "perreo-navideno",
    foto: "/demos/discoteca/flyer-perreo.webp",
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
    general: { precio: 35, cupo: 60, vendidas: 20 },
    vip: { precio: 60, cupo: 20, vendidas: 5 },
  },
  {
    id: "anio",
    slug: "ano-nuevo",
    foto: "/demos/discoteca/flyer-anio.webp",
    fondo: "/demos/discoteca/fondo-anio.webp",
    chip: "Mié 31",
    fecha: "Miércoles 31 de diciembre",
    hora: "10 p. m.",
    titulo: ["AÑO", "NUEVO"],
    genero: "Cumbia, salsa y conteo a medianoche",
    lineup: [
      { rol: "Orquesta en vivo", quien: "Cumbia Sideral" },
      { rol: "Hasta el amanecer", quien: "Valeria K y DJ Kairo" },
    ],
    tinta: { titulo: "#FFE600", banda: "#21D4FD" },
    general: { precio: 80, cupo: 120, vendidas: 38 },
    vip: { precio: 140, cupo: 30, vendidas: 9 },
  },
];

export const NOCHE_INICIAL = "neon";

export const nochePorSlug = (slug: string) => noches.find((n) => n.slug === slug);

/** Negro o blanco, el que más contraste tenga sobre el color dado (WCAG). */
export function textoSobre(hex: string) {
  const canal = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
  return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? "#000000" : "#FFFFFF";
}

// La Vista del dueño sigue la noche principal.
const principal = noches.find((n) => n.id === NOCHE_INICIAL)!;
export const CUPO_GENERAL = principal.general.cupo;
export const VENDIDAS_GENERAL = principal.general.vendidas;

// ---------- Plano: 12 Boxes en 3 zonas (decisión 39) ----------

export type Nivel = "silver" | "gold" | "black";
export type Zona = "pista" | "mezzanine" | "terraza";

// El Box se separa pagando el adelanto por la web; el resto del precio se paga en el local.
// color: el del nivel en el Plano. Ninguno repite el color de un Evento: el Box elegido se pinta con ese (decisión 67).
export const niveles: Record<Nivel, { nombre: string; precio: number; adelanto: number; personas: number; incluye: string[]; color: string }> = {
  silver: { nombre: "Silver", precio: 350, adelanto: 100, personas: 6, incluye: ["1 botella de ron", "6 Entradas", "Mixers sin límite"], color: "#E6E6E6" },
  gold: { nombre: "Gold", precio: 600, adelanto: 150, personas: 10, incluye: ["2 botellas premium", "10 Entradas", "Vista a la cabina"], color: "#D4AF37" },
  black: { nombre: "Black", precio: 1100, adelanto: 300, personas: 15, incluye: ["Champagne y 2 premium", "15 Entradas", "Ingreso por puerta VIP"], color: "#8B5CF6" },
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

// Separados antes de que llegue el Usuario final (noche principal).
export const OCUPADOS_INICIALES = ["P2", "P5", "M1", "M3", "T2"];

// Resumen por nivel para la Vista del dueño.
export const boxes = (Object.keys(niveles) as Nivel[]).map((id) => ({
  id,
  name: niveles[id].nombre,
  price: niveles[id].precio,
  total: plano.filter((b) => b.nivel === id).length,
  vendidos: plano.filter((b) => b.nivel === id && OCUPADOS_INICIALES.includes(b.id)).length,
}));

// ---------- Ventas en vivo ----------

/** Lo que se vendió: una o varias Entradas, o un Box. */
export type TipoVenta = "entrada" | "box";

export type Venta = {
  id: string;
  hora: string;
  tipo: TipoVenta;
  detalle: string;
  cantidad: number;
  total: number;
  metodo: string;
  cliente: string;
  live?: boolean;
  noche?: string;
  box?: string;
};

export const KEY = "px-demo-discoteca-ventas";

export const seed: Venta[] = [
  { id: "S1", hora: "18:02", tipo: "entrada", detalle: "General", cantidad: 4, total: 140, metodo: "Yape", cliente: "Camila R." },
  { id: "S2", hora: "18:15", tipo: "box", detalle: "Box Gold", cantidad: 1, total: 600, metodo: "Tarjeta", cliente: "Luis F." },
  { id: "S3", hora: "18:31", tipo: "entrada", detalle: "General", cantidad: 2, total: 70, metodo: "Yape", cliente: "Andrea P." },
  { id: "S4", hora: "18:47", tipo: "box", detalle: "Box Silver", cantidad: 1, total: 350, metodo: "Yape", cliente: "Grupo Sebas" },
];

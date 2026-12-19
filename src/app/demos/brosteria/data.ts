// Datos de ejemplo de la Demo de brostería. En un Cliente real vienen de la base de datos.

export const C = {
  cream: "#FBF1DD",
  paper: "#FFF8EC",
  ink: "#24120A",
  red: "#C8201A",
  redDeep: "#8F140F",
  mustard: "#F4B740",
  brown: "#6E3A1E",
  line: "#24120A1F",
};

export type Cat = "combos" | "broaster" | "alitas" | "sanguches" | "bebidas";

export type Item = { id: string; cat: Cat; name: string; desc: string; price: number; img: string; tag?: string; kcal?: string };

export const cats: { id: Cat; label: string }[] = [
  { id: "combos", label: "Combos" },
  { id: "broaster", label: "Broaster" },
  { id: "alitas", label: "Alitas" },
  { id: "sanguches", label: "Sánguches" },
  { id: "bebidas", label: "Bebidas" },
];

const img = (n: string) => `/demos/brosteria/${n}.webp`;

export const menu: Item[] = [
  {
    id: "c1",
    cat: "combos",
    name: "Combo Familiar",
    desc: "8 piezas, papas familiares, ensalada y chicha 1 L",
    price: 69.9,
    img: img("balde"),
    tag: "Más pedido",
  },
  { id: "c2", cat: "combos", name: "Combo Dúo", desc: "4 piezas, papas medianas y 2 gaseosas", price: 38.9, img: img("pollo-crocante") },
  { id: "c3", cat: "combos", name: "Combo Personal", desc: "2 piezas, papas y gaseosa", price: 19.9, img: img("piezas") },
  { id: "b1", cat: "broaster", name: "1/4 Broaster", desc: "Pierna o pecho, papas y ensalada fresca", price: 16.5, img: img("cuarto") },
  { id: "b2", cat: "broaster", name: "Broaster x6", desc: "Seis piezas crocantes en canasta", price: 32.9, img: img("canasta") },
  {
    id: "b3",
    cat: "broaster",
    name: "Salchibroaster",
    desc: "Papas, hot dog y trozos de broaster con cremas",
    price: 18.9,
    img: img("salchipapa"),
  },
  {
    id: "a1",
    cat: "alitas",
    name: "Alitas BBQ x8",
    desc: "Glaseadas en BBQ ahumada de la casa",
    price: 24.9,
    img: img("alitas-bbq"),
    tag: "2x1 martes",
  },
  {
    id: "a2",
    cat: "alitas",
    name: "Alitas acevichadas x8",
    desc: "Con salsa acevichada y ajonjolí",
    price: 25.9,
    img: img("alitas"),
    tag: "Nuevo",
  },
  {
    id: "s1",
    cat: "sanguches",
    name: "Sánguche Broaster",
    desc: "Pechuga crocante, col, palta y salsa de la casa",
    price: 15.9,
    img: img("sanguche"),
  },
  { id: "s2", cat: "sanguches", name: "Sánguche Doble", desc: "Doble pechuga, queso y papas al hilo", price: 19.9, img: img("sanguche-2") },
  { id: "d1", cat: "bebidas", name: "Chicha morada 1 L", desc: "Hecha en casa con maíz morado y piña", price: 9.0, img: img("chicha") },
  { id: "d2", cat: "bebidas", name: "Papas extra", desc: "Porción mediana, recién fritas", price: 7.5, img: img("papas") },
];

export const zonas = [
  { id: "z1", label: "Pueblo Libre", fee: 4 },
  { id: "z2", label: "Magdalena", fee: 5 },
  { id: "z3", label: "Jesús María", fee: 6 },
  { id: "z0", label: "Recojo en tienda", fee: 0 },
];

export type EstadoPedido = "nuevo" | "cocina" | "camino" | "entregado";

export type Pedido = {
  id: string;
  hora: string;
  cliente: string;
  zona: string;
  items: { name: string; q: number }[];
  total: number;
  pago: string;
  estado: EstadoPedido;
  live?: boolean;
};

export const KEY = "px-demo-brosteria-pedidos";

export const estados: { id: EstadoPedido; label: string }[] = [
  { id: "nuevo", label: "Nuevos" },
  { id: "cocina", label: "En cocina" },
  { id: "camino", label: "En camino" },
  { id: "entregado", label: "Entregados" },
];

// Pedidos de ejemplo para que la Vista del dueño no empiece vacía.
export const seed: Pedido[] = [
  {
    id: "A1F3K",
    hora: "19:42",
    cliente: "Rosa M.",
    zona: "Magdalena",
    items: [{ name: "Combo Familiar", q: 1 }],
    total: 74.9,
    pago: "Yape",
    estado: "cocina",
  },
  {
    id: "B7Q2L",
    hora: "19:38",
    cliente: "Jorge P.",
    zona: "Pueblo Libre",
    items: [{ name: "Alitas BBQ x8", q: 2 }],
    total: 53.8,
    pago: "Tarjeta",
    estado: "camino",
  },
  {
    id: "C9W4N",
    hora: "19:20",
    cliente: "Lucía R.",
    zona: "Recojo en tienda",
    items: [
      { name: "Combo Dúo", q: 1 },
      { name: "Chicha morada 1 L", q: 1 },
    ],
    total: 47.9,
    pago: "Efectivo",
    estado: "entregado",
  },
  {
    id: "D2E8M",
    hora: "19:05",
    cliente: "Carlos V.",
    zona: "Jesús María",
    items: [{ name: "1/4 Broaster", q: 3 }],
    total: 55.5,
    pago: "Yape",
    estado: "entregado",
  },
];

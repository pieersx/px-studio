// Datos de ejemplo de la Demo de brostería. En un Cliente real vienen de la base de datos.

// Colores de la cocina: aceite tostado de fondo, ají amarillo para lo que se toca y masa para el texto.
export const C = {
  tostado: "#170D07",
  caoba: "#2B1A10",
  masa: "#FFF1D6",
  papel: "#FFFAF0",
  arena: "#D9C2A3",
  aji: "#FFB81C",
  canela: "#70492C",
  linea: "#170D0726",
};

export const pen = (n: number) => `S/ ${n.toFixed(2)}`;

// Bagel Fat One: letra gorda y redonda, como la masa inflada. Solo tiene un peso.
export const titulo = "font-display font-normal tracking-[-0.01em]";

export type Cat = "combos" | "broaster" | "alitas" | "sanguches" | "bebidas";

export type Item = { id: string; cat: Cat; name: string; desc: string; price: number; img: string; alt: string; tag?: string };

export const cats: { id: Cat; label: string; titulo: string }[] = [
  { id: "combos", label: "Combos", titulo: "Combos" },
  { id: "broaster", label: "Broaster", titulo: "Broaster" },
  { id: "alitas", label: "Alitas", titulo: "Alitas" },
  { id: "sanguches", label: "Sánguches", titulo: "Sánguches" },
  { id: "bebidas", label: "Extras", titulo: "Para acompañar" },
];

const img = (n: string) => `/demos/brosteria/${n}.webp`;

export const menu: Item[] = [
  {
    id: "c1",
    cat: "combos",
    name: "Combo Familiar",
    desc: "8 piezas, papas familiares, ensalada y chicha de 1 litro",
    price: 69.9,
    img: img("combo-familiar"),
    alt: "Ocho piezas de pollo broaster en un plato negro, con limón",
    tag: "El más pedido",
  },
  {
    id: "c2",
    cat: "combos",
    name: "Combo Dúo",
    desc: "4 piezas, papas medianas y 2 gaseosas",
    price: 38.9,
    img: img("combo-duo"),
    alt: "Piezas de pollo broaster con papas fritas en una fuente blanca",
  },
  {
    id: "c3",
    cat: "combos",
    name: "Combo Personal",
    desc: "2 piezas, papas y gaseosa",
    price: 19.9,
    img: img("combo-personal"),
    alt: "Pollo crocante con papas fritas y cremas en un plato de madera",
  },
  {
    id: "b2",
    cat: "broaster",
    name: "Broaster x6",
    desc: "Seis piezas recién salidas del aceite",
    price: 32.9,
    img: img("broaster-seis"),
    alt: "Piezas de pollo broaster apiladas en un plato",
  },
  {
    id: "b1",
    cat: "broaster",
    name: "1/4 Broaster",
    desc: "Pierna o pecho, con papas y ensalada fresca",
    price: 16.5,
    img: img("cuarto-broaster"),
    alt: "Pierna y encuentro broaster con papas y kétchup",
  },
  {
    id: "b3",
    cat: "broaster",
    name: "Salchipapa a lo pobre",
    desc: "Papas, hot dog, huevo frito y cremas",
    price: 18.9,
    img: img("salchipapa-huevo"),
    alt: "Canasta de papas con hot dog y un huevo frito encima",
  },
  {
    id: "a1",
    cat: "alitas",
    name: "Alitas BBQ x8",
    desc: "Los martes pides 8 y te llevas 16 por el mismo precio",
    price: 24.9,
    img: img("alitas-sarten"),
    alt: "Alitas glaseadas en salsa BBQ, servidas en sartén",
    tag: "2x1 solo los martes",
  },
  {
    id: "a2",
    cat: "alitas",
    name: "Alitas acevichadas x8",
    desc: "Con salsa acevichada y ajonjolí",
    price: 25.9,
    img: img("alitas-acevichadas"),
    alt: "Alitas con ajonjolí en un plato hondo negro, con salsa blanca aparte",
    tag: "Nuevo",
  },
  {
    id: "s2",
    cat: "sanguches",
    name: "Sánguche Doble",
    desc: "Doble pechuga crocante, tomate y lechuga",
    price: 19.9,
    img: img("sanguche-doble"),
    alt: "Sánguche con dos capas de pollo crocante, tomate y lechuga",
  },
  {
    id: "s1",
    cat: "sanguches",
    name: "Sánguche Broaster",
    desc: "Pechuga crocante, lechuga y mayonesa de la casa",
    price: 15.9,
    img: img("sanguche-broaster"),
    alt: "Sánguche de pollo broaster con lechuga y mayonesa",
  },
  {
    id: "d1",
    cat: "bebidas",
    name: "Chicha morada 1 L",
    desc: "Hecha en casa con maíz morado y piña",
    price: 9.0,
    img: img("chicha-jarra"),
    alt: "Jarra y vaso de chicha morada helada",
  },
  {
    id: "d2",
    cat: "bebidas",
    name: "Papas extra",
    desc: "Porción mediana, recién fritas",
    price: 7.5,
    img: img("papas-canasta"),
    alt: "Canastilla de papas fritas doradas",
  },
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

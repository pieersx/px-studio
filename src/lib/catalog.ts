// Catálogo de demos y paquetes. Precios en soles (PEN), referencia Lima 2026.
// La explicación de cada precio está en docs/negocio/precios.md.

export type Demo = {
  slug: string;
  rubro: string;
  nombre: string;
  resumen: string;
  funciones: string[];
  paquete: "Básico" | "Pro" | "Premium";
  desde: number;
  semanas: string;
  // colores de la miniatura del catálogo
  bg: string;
  fg: string;
  accent: string;
};

export const demos: Demo[] = [
  {
    slug: "brosteria",
    rubro: "Brostería · Pollería",
    nombre: "Don Lucho Broaster",
    resumen:
      "Carta digital con combos, carrito y pedido directo por WhatsApp con dirección y método de pago.",
    funciones: ["Carta con combos y extras", "Carrito en vivo", "Pedido a WhatsApp", "Zonas de delivery"],
    paquete: "Pro",
    desde: 2500,
    semanas: "3–4 semanas",
    bg: "#F6E7C8",
    fg: "#2A1508",
    accent: "#D7261E",
  },
  {
    slug: "barberia",
    rubro: "Barbería · Salón",
    nombre: "Navaja & Co.",
    resumen:
      "Reserva en 4 pasos: servicio, barbero, día y hora. El cliente recibe la confirmación y el recordatorio.",
    funciones: ["Reservas por barbero", "Horarios libres en vivo", "Recordatorio WhatsApp", "Panel del dueño"],
    paquete: "Pro",
    desde: 2800,
    semanas: "3–5 semanas",
    bg: "#1C1A17",
    fg: "#EDE6DA",
    accent: "#C8A25A",
  },
  {
    slug: "discoteca",
    rubro: "Discoteca · Lounge",
    nombre: "Club Órbita",
    resumen:
      "Agenda de eventos, entradas por tipo con cupos y reserva de box sobre el plano del local.",
    funciones: ["Eventos con cuenta regresiva", "Entradas Free / VIP", "Plano de boxes", "Listas de promotores"],
    paquete: "Premium",
    desde: 6500,
    semanas: "6–8 semanas",
    bg: "#07070A",
    fg: "#F2F2F2",
    accent: "#C6FF3D",
  },
];

export type Paquete = {
  nombre: "Básico" | "Pro" | "Premium";
  para: string;
  rango: string;
  semanas: string;
  incluye: string[];
};

export const paquetes: Paquete[] = [
  {
    nombre: "Básico",
    para: "Negocios que necesitan aparecer y vender por WhatsApp",
    rango: "S/ 900 – 1,500",
    semanas: "1–2 semanas",
    incluye: [
      "Web de una página, rápida y adaptada a celular",
      "Carta, servicios o catálogo editable",
      "Botón de WhatsApp, mapa y redes",
      "Dominio y hosting el primer año",
      "Google Business configurado",
    ],
  },
  {
    nombre: "Pro",
    para: "Negocios que quieren pedidos o reservas sin llamadas",
    rango: "S/ 2,500 – 4,500",
    semanas: "3–5 semanas",
    incluye: [
      "Todo lo del Básico",
      "Una función clave: pedidos, reservas o entradas",
      "Panel simple para el dueño",
      "Base de datos y copias de seguridad",
      "Capacitación de 1 hora + video guía",
    ],
  },
  {
    nombre: "Premium",
    para: "Negocios con caja, inventario o varios locales",
    rango: "S/ 6,000 – 15,000+",
    semanas: "6–12 semanas",
    incluye: [
      "Sistema a medida: caja, inventario, reportes",
      "Usuarios con roles (dueño, cajero, mozo)",
      "Pagos con Yape, Plin o tarjeta",
      "Integraciones (WhatsApp, facturación)",
      "Soporte prioritario 3 meses",
    ],
  },
];

export const soles = (n: number) => `S/ ${n.toLocaleString("es-PE")}`;

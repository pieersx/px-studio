// Catálogo de demos y paquetes. Precios en soles (PEN), referencia Lima 2026.
// La explicación de cada precio está en docs/negocio/precios.md.

export type Demo = {
  slug: "brosteria" | "barberia" | "discoteca";
  /** Cómo llama el dueño a su negocio: completa «Tu … vende mientras tú atiendes». */
  negocio: string;
  nombre: string;
  /** Lo que hace el Usuario final, en una línea. */
  resumen: string;
  paquete: "Básico" | "Pro" | "Premium";
  desde: number;
  semanas: string;
  /** Capturas en celular para la portada (bun run capturas:portada). Van escritas aquí porque su nombre cambia al renovarlas. */
  pantallas: { usuario: string; dueno: string };
  /** El aviso que le llega al dueño en la portada. */
  aviso: { titulo: string; detalle: string };
  /** Colores con los que la portada se pinta de este Rubro. */
  color: { fondo: string; tinta: string; boton: string; botonTinta: string };
};

export const demos: Demo[] = [
  {
    slug: "brosteria",
    negocio: "pollería",
    nombre: "Don Lucho",
    resumen: "Elige, paga con Yape y mira cómo avanza su pedido.",
    paquete: "Pro",
    desde: 2500,
    semanas: "3–4 semanas",
    pantallas: { usuario: "/home/don-lucho-inicio.webp", dueno: "/home/don-lucho-dueno-movil.webp" },
    aviso: { titulo: "Nuevo pedido, S/ 74.90", detalle: "Combo Familiar, pagado con Yape" },
    color: { fondo: "#FFB81C", tinta: "#170D07", boton: "#170D07", botonTinta: "#FFF1D6" },
  },
  {
    slug: "barberia",
    negocio: "barbería",
    nombre: "Navaja & Co.",
    resumen: "Elige el corte por su foto, su barbero y la hora.",
    paquete: "Pro",
    desde: 2800,
    semanas: "3–5 semanas",
    pantallas: { usuario: "/home/navaja-inicio.webp", dueno: "/home/navaja-dueno-movil.webp" },
    aviso: { titulo: "Nueva reserva, hoy 16:15", detalle: "Taper fade con Kevin" },
    color: { fondo: "#0E2B25", tinta: "#F0F3EE", boton: "#F2B632", botonTinta: "#10201C" },
  },
  {
    slug: "discoteca",
    negocio: "discoteca",
    nombre: "Órbita",
    resumen: "Compra su Entrada en 2 toques o separa un Box en el Plano 3D.",
    paquete: "Premium",
    desde: 6500,
    semanas: "6–8 semanas",
    pantallas: { usuario: "/home/orbita-inicio.webp", dueno: "/home/orbita-dueno-movil.webp" },
    aviso: { titulo: "Box P3 separado, S/ 350", detalle: "Noche Neón, zona Pista" },
    color: { fondo: "#FF2E93", tinta: "#000000", boton: "#000000", botonTinta: "#FFFFFF" },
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
    para: "Para aparecer en Google y vender por WhatsApp",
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
    para: "Para recibir pedidos o reservas sin llamadas",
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
    para: "Para manejar caja, inventario o varios locales",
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

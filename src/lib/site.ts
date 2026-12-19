// Datos del estudio. Cambia aquí y se actualiza toda la web (portafolio, tarjeta, demos).
// TODO: reemplaza los valores marcados antes de publicar.

const whatsapp = "51986326411"; // código de país (51) + número, sin + ni espacios

export const waLink = (text: string) =>
  `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;

export const site = {
  brand: "PX Studio",
  owner: "Piers",
  role: "Ingeniero de sistemas · Diseño y desarrollo web",
  city: "Lima, Perú",
  url: "https://px-studio.vercel.app", // TODO: cambiar al dominio final (ej. pxstudio.pe) cuando lo compres
  whatsapp,
  email: "pieersx@gmail.com", // correo de contacto por ahora; cambiar al del dominio cuando lo compres
  github: "https://github.com/pieersx",
  // Hasta tener Cal.com, "agendar" abre WhatsApp con el mensaje listo.
  calendar: waLink("Hola Piers, quiero agendar una llamada de 30 min."),
};


// Datos del estudio. Cambia aquí y se actualiza toda la web (portafolio, tarjeta, demos).
// TODO: reemplaza los valores marcados antes de publicar.

export const site = {
  brand: "PX Studio",
  owner: "Piers",
  role: "Ingeniero de sistemas · Diseño y desarrollo web",
  city: "Lima, Perú",
  url: "https://px-studio.vercel.app", // TODO: cambiar al dominio final (ej. pxstudio.pe) cuando lo compres
  whatsapp: "51900000000", // TODO: tu número con código de país, sin + ni espacios
  email: "hola@pxstudio.pe", // TODO: correo del dominio (Google Workspace o Zoho)
  github: "https://github.com/pieersx",
  calendar: "https://cal.com/pxstudio", // TODO: tu enlace de Cal.com
  instagram: "https://instagram.com/pxstudio", // TODO
};

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

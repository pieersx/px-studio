import localFont from "next/font/local";

// Fuentes de Fontshare (ITF Free Font License, uso comercial permitido), alojadas en el sitio.
// Solo se precarga lo que pinta el titular; la cursiva aparece más abajo.
export const gambetta = localFont({ src: "../../../fonts/gambetta-400-normal.woff2", weight: "400", variable: "--font-gambetta" });

export const gambettaCursiva = localFont({ src: "../../../fonts/gambetta-400-italic.woff2", weight: "400", style: "italic", variable: "--font-gambetta-cursiva", preload: false });

export const generalSans = localFont({
  src: [
    { path: "../../../fonts/general-sans-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/general-sans-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-general",
  preload: false,
});

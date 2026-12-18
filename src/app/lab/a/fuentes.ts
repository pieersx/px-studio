import localFont from "next/font/local";

// Fuentes de Fontshare (ITF Free Font License, uso comercial permitido), alojadas en el sitio.
export const tanker = localFont({ src: "../../../fonts/tanker-400-normal.woff2", variable: "--font-tanker", weight: "400" });

export const generalSans = localFont({
  src: [
    { path: "../../../fonts/general-sans-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/general-sans-500-normal.woff2", weight: "500" },
    { path: "../../../fonts/general-sans-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-general",
});

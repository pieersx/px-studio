import localFont from "next/font/local";

// Fontshare (ITF Free Font License, uso comercial permitido), alojadas en el sitio (decisión 41).
// Tanker es la letra de cartel; General Sans, la de lectura.
export const tanker = localFont({ src: "../../../fonts/tanker-400-normal.woff2", weight: "400", variable: "--font-display-demo" });

export const generalSans = localFont({
  src: [
    { path: "../../../fonts/general-sans-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/general-sans-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-general",
});

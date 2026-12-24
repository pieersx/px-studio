import { Bagel_Fat_One, Sofia_Sans_Extra_Condensed } from "next/font/google";
import localFont from "next/font/local";

// Cada Rubro habla con la letra de su Demo. Solo se precarga la que se ve al abrir.
const bagel = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--letra-brosteria" });
const sofia = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--letra-barberia", preload: false });
const tanker = localFont({
  src: "../../fonts/tanker-400-normal.woff2",
  weight: "400",
  variable: "--letra-discoteca",
  preload: false,
});

export const letras = `${bagel.variable} ${sofia.variable} ${tanker.variable}`;

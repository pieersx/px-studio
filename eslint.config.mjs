import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Las pruebas navegan con irA (e2e/ayudantes.ts): espera la carga y evita toques perdidos en WebKit.
  {
    files: ["e2e/**/*.spec.ts"],
    rules: {
      "no-restricted-properties": ["error", { object: "page", property: "goto", message: "Usa irA(page, ruta) de e2e/ayudantes.ts." }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Archivos de herramientas externas que git ignora con su propio .gitignore (ESLint no lo lee).
    ".github/modernize/**",
  ]),
]);

export default eslintConfig;

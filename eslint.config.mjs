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
      "no-restricted-properties": [
        "error",
        { object: "page", property: "goto", message: "Usa irA(page, ruta) de e2e/ayudantes.ts." },
        // En la CI, más lenta, un número fijo falla a veces: se espera lo que se quiere ver.
        { property: "waitForTimeout", message: "Espera lo que quieres ver: expect.poll(...) o expect(...).toHaveCount(...)." },
      ],
      // En WebKit asignar a navigator.* no siempre se respeta y corre el real: la prueba pasa o falla por otra causa (#40).
      "no-restricted-syntax": [
        "error",
        {
          selector: "AssignmentExpression[left.type='MemberExpression'][left.object.object.name='navigator']",
          message: "Asignar a navigator.* no se respeta en WebKit: redefínelo con Object.defineProperty en el prototipo y en la instancia.",
        },
      ],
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

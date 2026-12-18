import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const rutas = ["/", "/card", "/demos/brosteria", "/demos/barberia", "/demos/discoteca", "/demos/brosteria/dueno", "/demos/barberia/dueno", "/demos/discoteca/dueno"];

for (const ruta of rutas) {
  test(`sin errores graves de accesibilidad en ${ruta}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    // Espera a que terminen las animaciones de entrada para medir el contraste final.
    await page.waitForTimeout(1500);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const graves = violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(
      graves.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodos · ${v.nodes[0]?.target.join(" ")}`),
    ).toEqual([]);
  });
}

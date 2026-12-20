import { expect, test } from "@playwright/test";
import { irA } from "./ayudantes";

// TEMPORAL (#35): no se fusiona. Repite el pago de prueba y, si el botón queda deshabilitado, falla con el estado real.
for (let i = 1; i <= 40; i++) {
  test(`diagnóstico #35 pago ${i}`, async ({ page }) => {
    await irA(page, "/demos/discoteca");
    await page.getByRole("button", { name: /Comprar Entrada/ }).click();
    await page.getByRole("button", { name: "Pagar S/ 70" }).click();
    const pago = page.getByRole("dialog", { name: /Pagar S\// });
    await expect(pago).toBeVisible();
    const cel = pago.getByPlaceholder("9XX XXX XXX");
    const cod = pago.getByPlaceholder("••••••");
    const boton = pago.getByRole("button", { name: /^Pagar S\// });
    await cel.fill("999888777");
    await cod.fill("123456");
    await page.waitForTimeout(1500);
    const estado = await page.evaluate(() => {
      const d = document.querySelector("[role=dialog][aria-modal]");
      const inputs = [...(d?.querySelectorAll("input") ?? [])].map((x) => x.value);
      const b = [...(d?.querySelectorAll("button") ?? [])].find((x) => /^Pagar S\//.test(x.textContent?.trim() ?? ""));
      const a = document.activeElement;
      return {
        inputs,
        disabled: b?.disabled,
        activo: a?.tagName + ":" + (a?.getAttribute("placeholder") ?? a?.getAttribute("role") ?? ""),
        dialogos: document.querySelectorAll("[role=dialog]").length,
      };
    });
    expect(JSON.stringify(estado), "estado tras los fill").toContain('"disabled":false');
    await boton.click();
  });
}

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { irA, pagarConYape } from "./ayudantes";

// El Modo puerta (#7): el portero escribe el código del Pase y la puerta lo marca como usado.

/** Compra 2 Entradas General de la noche inicial y devuelve el código impreso en su Pase. */
async function comprarYLeerCodigo(page: Page) {
  await irA(page, "/demos/discoteca");
  await page.getByRole("button", { name: /^Comprar Entrada desde/ }).click();
  await page.getByRole("button", { name: "Pagar S/ 70" }).click();
  await pagarConYape(page);
  const pase = page.getByRole("dialog", { name: "Tu pase" });
  await expect(pase.getByRole("img", { name: /Código QR/ })).toBeVisible({ timeout: 10_000 });
  return (await pase.getByText(/^ORB-/).innerText()).trim();
}

/** Escribe un código en el Modo puerta y lo valida. */
async function validar(page: Page, codigo: string) {
  await page.getByRole("textbox", { name: "Código del Pase" }).fill(codigo);
  await page.getByRole("button", { name: "Validar" }).click();
}

const resultado = (page: Page) => page.getByRole("status");

test("modo puerta: un Pase se valida con lo que cubre y al escribirlo otra vez dice la hora en que se usó", async ({ page }) => {
  const codigo = await comprarYLeerCodigo(page);

  await irA(page, "/demos/discoteca/puerta");
  // El portero escribe como puede: minúsculas, espacios de más y sin el prefijo.
  await validar(page, `  ${codigo.replace("ORB-", "").toLowerCase()} `);
  await expect(resultado(page)).toContainText("Válido");
  await expect(resultado(page)).toContainText("Entrada General · 2 personas");
  // El campo queda vacío y listo para el siguiente Pase.
  await expect(page.getByRole("textbox", { name: "Código del Pase" })).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "Código del Pase" })).toBeFocused();

  await validar(page, codigo);
  await expect(resultado(page)).toContainText("Ya usado");
  await expect(resultado(page)).toContainText(/a las \d{2}:\d{2}/);
});

test("modo puerta: un Pase de otro Evento dice para qué noche es y un código inventado no existe", async ({ page }) => {
  const codigo = await comprarYLeerCodigo(page);

  await irA(page, "/demos/discoteca/puerta");
  await page.getByRole("button", { name: "Jue 31" }).click();
  await validar(page, codigo);
  await expect(resultado(page)).toContainText("Otra noche");
  await expect(resultado(page)).toContainText("Noche Neón");
  // Entrar con un Pase de otra noche no lo gasta: en su noche sigue válido.
  await page.getByRole("button", { name: "Sáb 26" }).click();
  await validar(page, codigo);
  await expect(resultado(page)).toContainText("Válido");

  await validar(page, "ORB-ZZZZZ");
  await expect(resultado(page)).toContainText("No existe");
});

test("modo puerta: los códigos de las ventas de ejemplo también se validan", async ({ page }) => {
  await irA(page, "/demos/discoteca/puerta");
  await validar(page, "ORB-NEON1");
  await expect(resultado(page)).toContainText("Válido");
  await expect(resultado(page)).toContainText("Entrada General · 4 personas");
});

test("modo puerta: validar un Pase suma una persona más que entró en la Vista del dueño de ese Evento", async ({ page }) => {
  const codigo = await comprarYLeerCodigo(page);
  const entraron = async () => {
    await irA(page, "/demos/discoteca/dueno");
    return (await page.getByRole("definition").last().innerText()).trim();
  };
  const [antes, de] = (await entraron()).split("/");

  await irA(page, "/demos/discoteca/puerta");
  await validar(page, codigo);
  await expect(resultado(page)).toContainText("Válido");

  const [despues] = (await entraron()).split("/");
  expect(Number(despues)).toBe(Number(antes) + 2);
  expect((await entraron()).endsWith(`/${de}`)).toBe(true);
  // La Vista del dueño enlaza al Modo puerta.
  await expect(page.getByRole("link", { name: "Modo puerta" })).toHaveAttribute("href", "/demos/discoteca/puerta");
});

test("modo puerta: sin errores graves de accesibilidad con un resultado en pantalla", async ({ page }) => {
  await irA(page, "/demos/discoteca/puerta", { reposo: 500 });
  await validar(page, "ORB-NEON1");
  await expect(resultado(page)).toContainText("Válido");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const graves = violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(graves.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
});

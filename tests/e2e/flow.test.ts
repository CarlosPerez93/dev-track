import { randomUUID } from "node:crypto";
import { test, expect, type Page } from "@playwright/test";
import pg from "pg";

const emails = [`e2e-${randomUUID()}@example.test`, `e2e-${randomUUID()}@example.test`];
const password = "PruebaE2ELocal2026!";

test.afterAll(async () => {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (!connectionString) throw new Error("TEST_DATABASE_URL no está configurada.");
  const url = new URL(connectionString);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.port !== "5433" || url.pathname !== "/devtrack_test") {
    throw new Error("La limpieza requiere la base local devtrack_test.");
  }
  const db = new pg.Client({ connectionString });
  await db.connect();
  try {
    await db.query("BEGIN");
    const users = await db.query<{ id: string }>('SELECT id FROM "User" WHERE email = ANY($1)', [emails]);
    const ids = users.rows.map((user) => user.id);
    for (const table of ["Contribution", "Agent", "Project", "Client", "Subscription"]) {
      await db.query(`DELETE FROM "${table}" WHERE "userId" = ANY($1)`, [ids]);
    }
    await db.query('DELETE FROM "User" WHERE id = ANY($1)', [ids]);
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    await db.end();
  }
});

async function registerAndLogin(page: Page, email: string) {
  await page.goto("/register");
  await page.getByLabel("Nombre").fill("Usuario de prueba");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/login\?registered=1/);
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("registro, contribución, costos y aislamiento entre cuentas", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await registerAndLogin(page, emails[0]);
  await expect(page.getByText("Para comenzar,")).toBeVisible();
  await page.goto("/clients/new");
  await page.getByLabel("Nombre").fill("Cliente E2E");
  await page.getByRole("button", { name: "Guardar cliente" }).click();
  await expect(page).toHaveURL(/\/clients$/);
  await page.goto("/projects/new");
  await page.getByLabel("Nombre").fill("Proyecto E2E");
  await page.getByLabel("Cliente").selectOption({ label: "Cliente E2E" });
  await page.getByRole("button", { name: "Guardar proyecto" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.goto("/subscriptions/new");
  await page.getByLabel("Proveedor").fill("Proveedor E2E");
  await page.getByLabel("Plan", { exact: true }).fill("Pro");
  await page.getByLabel("Costo mensual").fill("10");
  await page.getByLabel("Inicio", { exact: true }).fill("2026-01-01");
  await page.getByLabel("Próxima renovación").fill("2026-02-01");
  await page.getByRole("button", { name: "Guardar suscripción" }).click();
  await expect(page).toHaveURL(/\/subscriptions$/);
  await page.goto("/agents");
  await page.getByRole("link", { name: "Codex" }).click();
  await page.getByLabel("Suscripción (opcional)").selectOption({ label: "Proveedor E2E · Pro" });
  await page.getByRole("button", { name: "Guardar agente" }).click();
  await expect(page).toHaveURL(/\/agents$/);
  await page.goto("/contributions/new");
  await page.getByLabel("Proyecto").selectOption({ label: "Proyecto E2E" });
  await page.getByLabel("Agente").selectOption({ label: "Codex" });
  await page.getByLabel("Modelo").fill("Modelo E2E");
  await page.getByLabel("Descripción").fill("Trabajo E2E");
  await page.getByLabel("Minutos ahorrados (opcional)").fill("45");
  await page.getByLabel("Fecha").fill("2026-02-15");
  await page.getByRole("button", { name: "Guardar contribución" }).click();
  await expect(page).toHaveURL(/\/contributions$/);
  const link = page.getByRole("link", { name: "Trabajo E2E" });
  await expect(link).toBeVisible();
  const foreignUrl = await link.getAttribute("href");
  if (!foreignUrl) throw new Error("La contribución no tiene enlace.");
  await page.goto("/dashboard?month=2026-02");
  await expect(page.getByText("Contribuciones:").locator("strong")).toHaveText("1");
  await expect(page.getByText("Minutos ahorrados:").locator("strong")).toHaveText("45");
  await expect(page.getByRole("row", { name: /Cliente E2E Proyecto E2E 10,00/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Total de suscripciones" }).locator("..")).toContainText("10,00");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await registerAndLogin(page, emails[1]);
  await page.goto(foreignUrl);
  await expect(page.getByRole("heading", { name: /404/ })).toBeVisible();
  await page.goto("/contributions");
  await expect(page.getByRole("link", { name: "Trabajo E2E" })).toHaveCount(0);
});

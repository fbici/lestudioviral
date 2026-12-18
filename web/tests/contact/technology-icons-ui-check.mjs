import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" }),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  id = "10000000-0000-4000-8000-000000000031";
let items = [],
  body;
const out = "../docs/validation-technology-icons";
fs.mkdirSync(out, { recursive: true });
try {
  await page.route(
    "**/api/admin/workspace?resource=technologies*",
    async (route) => {
      const req = route.request();
      if (req.method() === "GET") return route.fulfill({ json: { items } });
      body = req.postDataJSON();
      items = [
        { id, name: body.name, slug: body.slug, icon_key: body.iconKey },
      ];
      return route.fulfill({ json: { ok: true, id } });
    },
  );
  await page.goto(base + "technologies", { waitUntil: "networkidle" });
  await page
    .getByLabel("Partir d’une technologie courante", { exact: false })
    .selectOption("postgresql");
  assert.equal(
    await page.locator("[name=technologyName]").inputValue(),
    "PostgreSQL",
  );
  assert.equal(
    await page.locator("[name=technologyIcon]").inputValue(),
    "postgresql",
  );
  await page.locator(".technology-icon-picker summary").click();
  await page
    .getByRole("searchbox", { name: "Rechercher une icône", exact: true })
    .fill("mysql");
  await page
    .locator(".technology-icon-grid")
    .getByRole("button", { name: "MySQL", exact: true })
    .click();
  assert.equal(
    await page.locator(".technology-icon-preview img").getAttribute("src"),
    "/icons/technologies/mysql.svg",
  );
  await page
    .getByRole("button", { name: "Créer la technologie", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "Technologie enregistrée" })
    .waitFor();
  assert.equal(body.iconKey, "mysql");
  await page
    .getByRole("button", { name: "Modifier PostgreSQL", exact: true })
    .click();
  assert.equal(
    await page.locator("[name=technologyIcon]").inputValue(),
    "mysql",
  );
  await page.locator("[name=technologyName]").fill("Ma base de données");
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Ma base de données", exact: true })
    .waitFor();
  assert.equal(
    await page.locator(".admin-technology-list img").getAttribute("src"),
    "/icons/technologies/mysql.svg",
  );
  await page
    .getByRole("button", { name: "Modifier Ma base de données", exact: true })
    .click();
  await page.locator("[name=technologyIcon]").selectOption("generic");
  assert.equal(await page.locator(".technology-icon-preview svg").count(), 1);
  await page.locator("[name=technologyIcon]").selectOption("postgresql");
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "Technologie enregistrée" })
    .waitFor();
  await page.goto(base + "catalog-new", { waitUntil: "networkidle" });
  await page.locator("[name=type]").selectOption("project");
  const option = page.getByRole("checkbox", {
    name: "Ma base de données",
    exact: true,
  });
  await option.waitFor();
  assert.equal(
    await page.locator(".admin-technology-options img").getAttribute("src"),
    "/icons/technologies/postgresql.svg",
  );
  for (const width of [1376, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(base + "technologies", { waitUntil: "networkidle" });
    await page.locator(".technology-icon-picker summary").click();
    await page
      .locator(".technology-icon-grid img")
      .evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())));
    assert.equal(await page.locator(".technology-icon-grid img").count(), 62);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: `${out}/library-${width}.png`,
      fullPage: true,
    });
  }
  // Public project tags use the same local logos, including legacy records without icon_key.
  await page.goto(base + "detail-project", { waitUntil: "networkidle" });
  const count = await page.locator(".case-tags .technology-icon").count();
  assert.ok(count > 0);
  assert.equal(
    await page
      .locator(".case-tags .technology-label")
      .first()
      .evaluate((n) => getComputedStyle(n).borderTopWidth),
    "0px",
  );
  await page
    .locator(".case-tags")
    .last()
    .screenshot({ path: `${out}/public-project-tags.png` });
  assert.deepEqual(errors, []);
  console.log(
    "PASS: icon presets, searchable visual library, save/reopen/rename, generic option, project picker and public labels; 62 loaded SVGs at desktop/390/320px",
  );
} finally {
  await browser.close();
}

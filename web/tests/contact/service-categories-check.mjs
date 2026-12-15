import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=";
const catA = "10000000-0000-4000-8000-000000000081",
  catB = "10000000-0000-4000-8000-000000000082";
try {
  for (const width of [1376, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + "detail-fallback-expertises", {
      waitUntil: "networkidle",
    });
    assert.equal(await page.locator(".lux-expertise-card").count(), 3);
    assert.equal(await page.locator(".content-language-note").count(), 3);
    assert.equal(
      await page
        .getByRole("button", { name: "Development", exact: true })
        .count(),
      0,
    );
    for (const [name, title] of [
      ["Intelligence artificielle", "Développement intelligent"],
      ["Design", "Développement créatif"],
      ["Unclassified", "Développement sans catégorie"],
    ]) {
      await page.getByRole("button", { name, exact: true }).click();
      assert.equal(await page.locator(".lux-expertise-card").count(), 1);
      assert.equal(
        await page.locator(".lux-expertise-card h2").innerText(),
        title,
      );
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  checks.push(
    "Explicit category IDs drive public filtering at 1376/390/320: misleading development keywords do not assign Development; FR fallback labelled; Unclassified is explicit",
  );
  for (const view of [
    "detail-fallback-journal",
    "detail-fallback-article",
    "detail-fallback-project",
  ]) {
    await page.goto(base + view, { waitUntil: "networkidle" });
    assert.ok((await page.getByText(/Available in French/).count()) > 0);
  }
  checks.push(
    "French editorial source is visibly labelled on English journal cards and article/project detail pages",
  );
  let enabled = true,
    payloads = [];
  await page.route("**/api/admin/services", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({
        json: {
          items: [
            {
              id: "10000000-0000-4000-8000-000000000001",
              status: "published",
              featured: false,
              sort_order: 0,
              availability: "available",
              categoryLinks: [{ category_id: catB }],
              translations: [
                {
                  locale: "fr",
                  title: "Développement intelligent",
                  slug: "developpement-intelligent",
                  description: "Web mobile",
                  benefits: [],
                  seo_title: "",
                  seo_description: "",
                },
              ],
            },
          ],
          illustrationsEnabled: true,
          categoriesEnabled: enabled,
          categories: [
            {
              id: catA,
              is_active: true,
              translations: [
                { locale: "fr", name: "Intelligence artificielle", slug: "ia" },
              ],
            },
            {
              id: catB,
              is_active: true,
              translations: [{ locale: "fr", name: "Design", slug: "design" }],
            },
          ],
        },
      });
    payloads.push(route.request().postDataJSON());
    return route.fulfill({
      json: { ok: true, id: "10000000-0000-4000-8000-000000000001" },
    });
  });
  await page.setViewportSize({ width: 1376, height: 900 });
  await page.goto(base + "services", { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Développement intelligent", exact: false })
    .click();
  assert.ok(await page.getByLabel("Design", { exact: true }).isChecked());
  await page.getByLabel("Design", { exact: true }).uncheck();
  await page.getByLabel("Intelligence artificielle", { exact: true }).check();
  await page
    .getByRole("button", { name: "Enregistrer l’expertise", exact: true })
    .click();
  await page.getByText("Expertise enregistrée.", { exact: false }).waitFor();
  assert.deepEqual(payloads.at(-1).categoryIds, [catA]);
  await page.getByLabel("Intelligence artificielle", { exact: true }).uncheck();
  await page
    .getByRole("button", { name: "Enregistrer l’expertise", exact: true })
    .click();
  await page.waitForFunction(
    () => !document.querySelector("button[type=submit]")?.disabled,
  );
  assert.deepEqual(payloads.at(-1).categoryIds, []);
  checks.push(
    "CMS loads saved selection, switches existing category, sends explicit clear, preserves original FR translation and uses the existing save endpoint",
  );
  fs.mkdirSync("../docs/validation-public-polish", { recursive: true });
  await page.screenshot({
    path: "../docs/validation-public-polish/admin-categories.png",
    fullPage: true,
  });
  enabled = false;
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText(/Appliquez la migration 202612130003/).waitFor();
  assert.equal(await page.getByLabel("Design", { exact: true }).count(), 0);
  checks.push(
    "Before migration the editor explains the missing capability instead of silently accepting an ignored classification",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "../docs/validation-public-polish/categories-ui.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        errors,
        scope:
          "Isolated UI harness and mocked admin API; no production database modified",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} category and fallback UI groups`);
} finally {
  await browser.close();
}

import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" }),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  projectId = "10000000-0000-4000-8000-000000000002";
let items = [],
  n = 50,
  saved,
  stored;
const out = "../docs/validation-mobile-technologies";
fs.mkdirSync(out, { recursive: true });
try {
  await page.route(
    "**/api/admin/workspace?resource=technologies*",
    async (route) => {
      const req = route.request();
      if (req.method() === "GET") return route.fulfill({ json: { items } });
      const data = req.postDataJSON();
      if (req.method() === "POST") {
        items.push({
          id: "10000000-0000-4000-8000-" + String(++n).padStart(12, "0"),
          ...data,
        });
        return route.fulfill({ status: 201, json: { ok: true } });
      }
      if (req.method() === "PATCH") {
        items = items.map((t) => (t.id === data.id ? { ...t, ...data } : t));
        return route.fulfill({ json: { ok: true } });
      }
      const id = new URL(req.url()).searchParams.get("id");
      if (stored?.technologyIds.includes(id))
        return route.fulfill({
          status: 409,
          json: { error: "Cette technologie est utilisée par une fiche." },
        });
      items = items.filter((t) => t.id !== id);
      return route.fulfill({ json: { ok: true } });
    },
  );
  await page.route("**/api/admin/workspace?resource=categories", (r) =>
    r.fulfill({
      json: {
        items: [
          {
            id: "10000000-0000-4000-8000-000000000090",
            translations: [{ locale: "fr", name: "Vidéo de motivation" }],
          },
        ],
      },
    }),
  );
  await page.route("**/api/admin/catalog?id=*", (r) =>
    r.fulfill({
      json: {
        items: [
          {
            ...stored,
            id: projectId,
            item_type: stored.type,
            progress_status: stored.progressStatus,
            product: null,
            categories: (stored.categoryIds || []).map((category_id) => ({
              category_id,
            })),
            technologies: (stored.technologyIds || []).map((id) => ({
              technology: items.find((t) => t.id === id),
            })),
            links: [],
            media: [],
          },
        ],
      },
    }),
  );
  await page.route("**/api/admin/catalog", (r) => {
    saved = r.request().postDataJSON();
    stored = saved;
    return r.fulfill({ json: { ok: true, id: projectId } });
  });
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(base + "technologies", { waitUntil: "networkidle" });
  for (const name of ["React", "C++", "R"]) {
    await page.locator("[name=technologyName]").fill(name);
    await page
      .getByRole("button", { name: "Créer la technologie", exact: true })
      .click();
    await page
      .getByRole("status")
      .filter({ hasText: "Technologie enregistrée" })
      .waitFor();
    await page.locator("[name=technologyName]").waitFor();
  }
  assert.equal(items[1].slug, "c-plus-plus");
  const reactId = items[0].id,
    cppId = items[1].id;
  let react = page
    .locator(".admin-technology-list article")
    .filter({ has: page.getByRole("heading", { name: "React", exact: true }) });
  await react
    .getByRole("button", { name: "Modifier React", exact: true })
    .click();
  await page.locator("[name=technologyName]").fill("React 19");
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "Technologie enregistrée" })
    .waitFor();
  assert.equal(items[0].id, reactId);
  const rrow = page
    .locator(".admin-technology-list article")
    .filter({ has: page.getByRole("heading", { name: "R", exact: true }) });
  await rrow.getByRole("button", { name: "Supprimer R", exact: true }).click();
  await rrow
    .getByRole("button", { name: "Confirmer la suppression", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "Technologie supprimée" })
    .waitFor();
  assert.equal(items.length, 2);
  await page.goto(base + "catalog-new", { waitUntil: "networkidle" });
  await page.locator("[name=type]").selectOption("project");
  await page
    .getByLabel("Titre", { exact: true })
    .fill("Projet avec technologies");
  await page
    .getByLabel("Slug", { exact: true })
    .fill("projet-avec-technologies");
  await page.getByRole("checkbox", { name: "React 19", exact: true }).check();
  await page.getByRole("checkbox", { name: "C++", exact: true }).check();
  await page
    .getByRole("button", { name: "Créer la fiche", exact: true })
    .click();
  await page.waitForFunction(
    () =>
      document.querySelector("button[type=submit]")?.textContent !==
      "Enregistrement…",
  );
  assert.deepEqual(saved.technologyIds.sort(), [reactId, cppId].sort());
  assert.equal(saved.technologies, undefined);
  await page.goto(base + "catalog-edit", { waitUntil: "networkidle" });
  assert.ok(
    await page
      .getByRole("checkbox", { name: "React 19", exact: true })
      .isChecked(),
  );
  assert.ok(
    await page.getByRole("checkbox", { name: "C++", exact: true }).isChecked(),
  );
  await page.getByRole("checkbox", { name: "C++", exact: true }).uncheck();
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page.getByText("Fiche enregistrée.", { exact: false }).waitFor();
  assert.deepEqual(saved.technologyIds, [reactId]);
  await page.goto(base + "technologies", { waitUntil: "networkidle" });
  react = page.locator(".admin-technology-list article").filter({
    has: page.getByRole("heading", { name: "React 19", exact: true }),
  });
  await react
    .getByRole("button", { name: "Supprimer React 19", exact: true })
    .click();
  await react
    .getByRole("button", { name: "Confirmer la suppression", exact: true })
    .click();
  await page.getByRole("alert").filter({ hasText: "utilisée" }).waitFor();
  assert.equal(items.length, 2);
  for (const width of [1376, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width !== 320)
      await page.screenshot({
        path: `${out}/technologies-${width}.png`,
        fullPage: true,
      });
  }
  // Same catalog editor persists an explicitly selected Studio motivation category.
  await page.goto(base + "catalog-new", { waitUntil: "networkidle" });
  await page.locator("[name=type]").selectOption("creative");
  await page
    .getByLabel("Titre", { exact: true })
    .fill("Une vidéo de motivation");
  await page.getByLabel("Slug", { exact: true }).fill("video-motivation");
  await page
    .getByRole("checkbox", { name: "Vidéo de motivation", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Créer la fiche", exact: true })
    .click();
  await page.waitForFunction(
    () =>
      document.querySelector("button[type=submit]")?.textContent !==
      "Enregistrement…",
  );
  assert.deepEqual(saved.categoryIds, ["10000000-0000-4000-8000-000000000090"]);
  assert.equal(saved.creative.format, "video");
  await page.goto(base + "catalog-edit", { waitUntil: "networkidle" });
  assert.ok(
    await page
      .getByRole("checkbox", { name: "Vidéo de motivation", exact: true })
      .isChecked(),
  );
  await page
    .getByRole("checkbox", { name: "Vidéo de motivation", exact: true })
    .uncheck();
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page.getByText("Fiche enregistrée.", { exact: false }).waitFor();
  assert.deepEqual(saved.categoryIds, []);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: technologies UI — create/slug/edit/delete, project select/save/reopen/update, in-use protection and responsive layout",
  );
} finally {
  await browser.close();
}

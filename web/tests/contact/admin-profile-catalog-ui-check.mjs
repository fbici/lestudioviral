import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" }),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  out = "../docs/validation-admin-profile-catalog";
fs.mkdirSync(out, { recursive: true });
let profile = {
    displayName: "Administrateur test",
    jobTitle: "Développeur",
    bio: "Présentation privée",
    avatarMediaId: null,
    avatarUrl: "",
    createdAt: "2026-12-01T00:00:00Z",
  },
  editable = true,
  profileError = false,
  statsError = false,
  uploads = 0;
const id = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const items = ["product", "project", "creative", "experiment"].map(
  (item_type, i) => ({
    id: id(i + 1),
    item_type,
    status: ["published", "draft", "scheduled", "archived"][i],
    updated_at: "2026-12-01T00:00:00Z",
    translations: [
      {
        locale: "fr",
        title:
          i === 0
            ? "Une très longue fiche de produit pour vérifier que les colonnes conservent leur alignement sans tronquer les titres"
            : "Contenu de test " + (i + 1),
        slug: "contenu-test-" + i,
      },
    ],
  }),
);
try {
  await page.route("**/api/admin/profile", async (route) => {
    if (profileError)
      return route.fulfill({
        status: 502,
        json: { error: "Profil temporairement indisponible." },
      });
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON();
      profile = {
        ...profile,
        ...body,
        avatarUrl: body.avatarMediaId ? "/api/media/uploads/profile-test" : "",
      };
    }
    return route.fulfill({ json: { profile, editable } });
  });
  await page.route("**/api/admin/catalog", (r) =>
    r.fulfill({ json: { items } }),
  );
  await page.route("**/api/admin/catalog/stats", (r) =>
    r.fulfill(
      statsError
        ? { status: 502, json: { error: "Compteurs indisponibles." } }
        : { json: { stats: { products: 235, projects: 19, studio: 8 } } },
    ),
  );
  await page.route("**/api/admin/media", (r) => {
    uploads++;
    return r.fulfill({
      status: 201,
      json: { id: id(90), key: "uploads/profile-test" },
    });
  });
  await page.route("**/api/media/uploads/profile-test", (r) =>
    r.fulfill({
      contentType: "image/jpeg",
      body: fs.readFileSync("public/brand/lsv-crest.jpg"),
    }),
  );
  for (const width of [1568, 1376, 1024, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(base + "catalog", { waitUntil: "networkidle" });
    assert.equal(
      await page.locator("[data-counter=products]").innerText(),
      "235",
    );
    assert.equal(
      await page.locator("[data-counter=projects]").innerText(),
      "19",
    );
    assert.equal(await page.locator("[data-counter=studio]").innerText(), "8");
    assert.equal(await page.locator(".catalog-data-table tbody tr").count(), 4);
    if (width > 760) {
      const heads = await page
        .locator(".catalog-data-table th")
        .evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect()));
      const cells = await page
        .locator(".catalog-data-table tbody tr")
        .first()
        .locator("td")
        .evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect()));
      for (let i = 0; i < 5; i++) {
        assert.ok(Math.abs(heads[i].left - cells[i].left) < 1);
        assert.ok(Math.abs(heads[i].width - cells[i].width) < 1);
      }
      if (width >= 1376) {
        const title = await page
            .locator(".catalog-overview__intro")
            .boundingBox(),
          cards = await page.locator(".catalog-counters").boundingBox();
        assert.ok(cards.x > title.x + title.width);
      }
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "No horizontal overflow " + width,
    );
    if ([1568, 390].includes(width))
      await page.screenshot({
        path: `${out}/catalog-${width}.png`,
        fullPage: true,
      });
  }
  await page
    .locator(".admin-catalog-filters select")
    .nth(0)
    .selectOption("creative");
  assert.equal(await page.locator("tbody tr").count(), 1);
  assert.match(await page.locator("tbody").innerText(), /Programmé/);
  assert.equal(
    await page.locator("[data-counter=products]").innerText(),
    "235",
  );
  await page.locator(".admin-catalog-filters select").nth(0).selectOption("");
  await page
    .locator(".admin-catalog-filters select")
    .nth(1)
    .selectOption("archived");
  assert.match(await page.locator("tbody").innerText(), /Archivé/);
  statsError = true;
  await page.goto(base + "catalog", { waitUntil: "networkidle" });
  assert.equal(await page.locator("[data-counter=products]").innerText(), "—");
  await page
    .getByRole("alert")
    .filter({ hasText: "Compteurs indisponibles" })
    .waitFor();
  statsError = false;
  await page.getByRole("button", { name: "Réessayer", exact: true }).click();
  await page.waitForFunction(
    () =>
      document.querySelector("[data-counter=products]")?.textContent === "235",
  );
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(base + "profile", { waitUntil: "networkidle" });
  assert.equal(
    await page.getByLabel("Nom affiché", { exact: true }).inputValue(),
    "Administrateur test",
  );
  await page
    .getByLabel("Nom affiché", { exact: true })
    .fill("Administrateur renommé");
  await page
    .getByLabel("Fonction", { exact: true })
    .fill("Analyste programmeur");
  await page
    .getByLabel("Présentation", { exact: false })
    .fill("Une présentation privée enregistrée.");
  await page
    .getByLabel("Importer : Photo de profil", { exact: true })
    .setInputFiles("public/brand/lsv-crest.jpg");
  await page
    .locator(".admin-profile-picture .media-image-field__preview img")
    .waitFor();
  assert.equal(uploads, 1);
  assert.equal(
    profile.avatarMediaId,
    null,
    "Upload is not saved until confirmation",
  );
  await page
    .getByRole("button", { name: "Enregistrer mon profil", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "profil a été enregistré" })
    .waitFor();
  assert.equal(profile.displayName, "Administrateur renommé");
  assert.equal(profile.avatarMediaId, id(90));
  assert.equal(
    await page.locator(".admin-profile-link img").getAttribute("src"),
    "/api/media/uploads/profile-test",
  );
  assert.match(
    await page.locator(".admin-profile-link").getAttribute("aria-label"),
    /Administrateur renommé/,
  );
  for (const width of [1376, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width !== 320)
      await page.screenshot({
        path: `${out}/profile-${width}.png`,
        fullPage: true,
      });
  }
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(
    await page.getByLabel("Nom affiché", { exact: true }).inputValue(),
    "Administrateur renommé",
  );
  assert.equal(
    await page.getByLabel("Fonction", { exact: true }).inputValue(),
    "Analyste programmeur",
  );
  await page.getByRole("button", { name: "Retirer", exact: true }).click();
  await page
    .getByRole("button", { name: "Enregistrer mon profil", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "profil a été enregistré" })
    .waitFor();
  assert.equal(profile.avatarMediaId, null);
  assert.equal(await page.locator(".admin-profile-link img").count(), 0);
  editable = false;
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(
    await page
      .getByRole("button", { name: "Enregistrer mon profil", exact: true })
      .isDisabled(),
  );
  await page.getByRole("alert").filter({ hasText: "202612130011" }).waitFor();
  profileError = true;
  await page.reload({ waitUntil: "networkidle" });
  await page
    .getByRole("alert")
    .filter({ hasText: "Profil temporairement indisponible" })
    .waitFor();
  assert.equal(await page.locator("form").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: aligned semantic catalog table, exact independent counters/error recovery, header identity, private profile upload/save/reopen/remove, migration guard and 6 responsive sizes",
  );
} finally {
  await browser.close();
}

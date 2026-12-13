import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const output = "../docs/validation";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1376, height: 900 } });
const errors = [],
  checks = [],
  mutations = [],
  views = [];
page.on("pageerror", (e) => errors.push(e.message));
const now = Date.now(),
  id = "10000000-0000-4000-8000-000000000002";
let failAudit = false,
  failBrand = false,
  failSave = false,
  failUpload = false;
const identity = {
  name: "Le Studio Viral",
  slogan: "L’innovation prend vie.",
  logoUrl: "/brand/lsv-crest.jpg",
  faviconUrl: "/favicon.ico",
  showLogo: true,
  watermark: false,
  hideName: false,
};
await page.route("**/api/admin/**", async (route) => {
  const req = route.request(),
    url = new URL(req.url());
  if (req.method() !== "GET") {
    if (url.pathname.endsWith("/media"))
      return route.fulfill({
        status: failUpload ? 502 : 201,
        json: failUpload
          ? { error: "Stockage de test indisponible" }
          : { id, key: "test/image.png" },
      });
    const body = req.postDataJSON();
    mutations.push({ method: req.method(), body });
    return route.fulfill({
      status: failSave ? 502 : 200,
      json: failSave
        ? { error: "Enregistrement refusé par le test" }
        : { ok: true, id, item: { setting_value: body.value } },
    });
  }
  const resource = url.searchParams.get("resource");
  if (resource === "audit")
    return route.fulfill({
      status: failAudit ? 502 : 200,
      json: failAudit
        ? { error: "Journal de test indisponible" }
        : {
            items: Array.from({ length: 23 }, (_, i) => ({
              id: `event-${i}`,
              action: [
                "article.publish",
                "media.upload",
                "category.delete",
                "catalog.update",
                "admin.login",
              ][i % 5],
              entity_type: i % 2 ? "catalog" : "article",
              entity_id: id,
              admin: i
                ? { display_name: `Admin ${i % 3}` }
                : { display_name: "=2+2" },
              created_at: new Date(now - i * 3600000).toISOString(),
              metadata: { testOnly: true },
            })),
          },
    });
  if (resource === "settings")
    return route.fulfill({
      status: failBrand ? 502 : 200,
      json: failBrand
        ? { error: "Marque de test indisponible" }
        : {
            items: [{ setting_key: "brand.identity", setting_value: identity }],
          },
    });
  if (url.pathname.endsWith("/catalog"))
    return route.fulfill({
      json: {
        items: [
          {
            id,
            item_type: "product",
            status: "draft",
            visibility: "private",
            featured: true,
            translations: [
              {
                locale: "fr",
                title: "Produit de test",
                slug: "produit-test",
                excerpt: "Résumé",
                description: "Description de test",
              },
            ],
            product: [
              {
                product_type: "digital",
                availability: "available",
                price_amount: 19000,
                currency: "XOF",
                store_key: "academi-digital",
                cover_image_url: "https://example.com/cover.jpg",
                external_purchase_url: "https://example.com/buy",
              },
            ],
          },
        ],
      },
    });
  return route.fulfill({
    json: {
      items: [
        {
          id,
          fileName: "Image-test.jpg",
          mimeType: "image/jpeg",
          fileSize: 102400,
          altText: { fr: "Image de test" },
          createdAt: new Date(now).toISOString(),
          url: "/images/studio-interior.jpg",
        },
      ],
    },
  });
});
async function go(view) {
  if (!page.url().startsWith("http://127.0.0.1:5174"))
    await page.goto(
      `http://127.0.0.1:5174/tests/visual/index.html?view=${view}`,
    );
  else
    await page.evaluate((view) => {
      history.pushState({}, "", `?view=${view}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, view);
  await page.waitForTimeout(200);
  await page.locator("h1").first().waitFor();
  await page.locator(".admin-loading").waitFor({ state: "hidden" });
}
await go("audit");
assert.equal(await page.locator("tbody tr").count(), 10);
await page.getByRole("button", { name: "Page suivante", exact: true }).click();
assert.equal(await page.locator("tbody tr").count(), 10);
await page.getByRole("button", { name: "Filtres", exact: true }).click();
await page
  .locator("#audit-advanced-filters select")
  .first()
  .selectOption("article");
assert.match(
  await page.locator(".resource-pagination").textContent(),
  /12 entrées/,
);
await page.getByRole("button", { name: "Réinitialiser" }).click();
await page.locator(".audit-entity").first().click();
assert.match(
  await page.locator(".audit-event-details").textContent(),
  /testOnly/,
);
await page
  .getByRole("searchbox", { name: "Rechercher dans le journal" })
  .fill("=2+2");
assert.equal(await page.locator(".audit-entity").count(), 1);
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "Exporter CSV" }).click();
const download = await downloadPromise;
const path = await download.path();
assert.match(fs.readFileSync(path, "utf8"), /'=2\+2/);
await page
  .getByRole("searchbox", { name: "Rechercher dans le journal" })
  .fill("inexistant-test");
await page
  .getByRole("heading", { name: "Aucun événement pour ces filtres" })
  .waitFor();
checks.push(
  "audit pagination, entity filter, expanded metadata, search, empty state, real CSV download, formula protection",
);
failAudit = true;
await go("media");
await go("audit");
await page.getByRole("alert").waitFor();
await page
  .getByRole("button", { name: "Exporter CSV" })
  .isDisabled()
  .then(assert.ok);
failAudit = false;
await page.getByRole("button", { name: "Réessayer" }).click();
await page.locator(".audit-entity").first().waitFor();
checks.push("audit API error and retry");
await go("settings");
const name = page.getByRole("textbox", {
  name: "Nom de la marque",
  exact: true,
});
await name.fill("Studio Test");
await page.getByRole("switch", { name: "Activer le filigrane" }).check();
await page.getByRole("button", { name: "Annuler", exact: true }).click();
assert.equal(await name.inputValue(), "Le Studio Viral");
await name.fill("Studio Test");
failSave = true;
await page
  .getByRole("button", { name: "Enregistrer les modifications", exact: true })
  .click();
await page.getByRole("alert").waitFor();
assert.match(
  await page.locator(".brand-save-bar").textContent(),
  /non enregistrées/,
);
failSave = false;
await page
  .getByRole("button", { name: "Enregistrer les modifications", exact: true })
  .click();
assert.ok(
  mutations.some(
    (m) =>
      m.body.key === "brand.identity" &&
      m.body.value.name === "Studio Test" &&
      m.body.isPublic,
  ),
);
await page
  .getByText("Identité de marque enregistrée.", { exact: false })
  .waitFor();
checks.push(
  "brand dirty state, switches, cancel, failed save retained, successful upsert payload",
);
failBrand = true;
await go("media");
await go("settings");
assert.ok(
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .isDisabled(),
);
failBrand = false;
await page.getByRole("button", { name: "Réessayer" }).click();
await page
  .getByRole("textbox", { name: "Nom de la marque", exact: true })
  .waitFor();
checks.push("brand load failure prevents save, retry");
await go("catalog-edit");
await page
  .getByRole("textbox", { name: "Titre", exact: true })
  .fill("Produit modifié");
await page
  .getByRole("button", { name: "Enregistrer les modifications", exact: true })
  .click();
assert.ok(
  mutations.some(
    (m) =>
      m.method === "PATCH" &&
      m.body.storeKey === "academi-digital" &&
      m.body.coverImageUrl === "https://example.com/cover.jpg" &&
      m.body.purchaseUrl === "https://example.com/buy" &&
      m.body.featured === true,
  ),
);
checks.push("catalog edit preserves storefront, cover, purchase URL, featured");
await go("editor");
const area = page.getByRole("textbox", {
  name: "Contenu de l’article",
  exact: true,
});
await area.fill("Un contenu de test");
await area.evaluate((node) => {
  node.focus();
  node.setSelectionRange(3, 10);
});
await page.getByRole("button", { name: "Gras", exact: true }).click();
assert.equal(await area.inputValue(), "Un **contenu** de test");
await page.getByRole("button", { name: "Aperçu", exact: true }).click();
assert.equal(
  await page.locator(".editorial-body-preview strong").textContent(),
  "contenu",
);
failUpload = true;
await page
  .getByLabel("Importer une image dans l’article")
  .setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from("test"),
  });
await page.getByText("Stockage de test indisponible").waitFor();
assert.equal(await area.inputValue(), "Un **contenu** de test");
checks.push(
  "editor selection formatting, rendered preview, upload failure keeps text",
);
await go("media");
assert.ok(
  await page
    .getByRole("button", { name: "Enregistrer les textes" })
    .isDisabled(),
);
assert.ok(
  await page.getByRole("button", { name: "Supprimer le fichier" }).isDisabled(),
);
assert.equal(await page.locator("textarea[readonly]").count(), 2);
checks.push(
  "media missing API capabilities prevent destructive or unsupported changes",
);
for (const width of [1376, 390]) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of [
    "detail-project",
    "detail-project-en",
    "detail-product",
    "detail-expertise",
    "detail-article",
    "editor",
    "catalog-edit",
    "settings",
    "audit",
  ]) {
    await go(view);
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    assert.ok(size.scroll <= size.width, `Overflow ${view} ${width}`);
    if (view.startsWith("detail-")) {
      assert.equal(await page.locator("main script").count(), 0);
      assert.equal(
        await page.locator('main a[href^="javascript:"]').count(),
        0,
      );
    }
    views.push({ view, ...size });
    await page.screenshot({
      path: `${output}/second-${view}-${width}.png`,
      fullPage: true,
      animations: "disabled",
    });
  }
}
await go("detail-product");
await page
  .locator("summary")
  .filter({ hasText: "Comment accéder au produit ?" })
  .click();
assert.ok(
  (await page.locator("details").first().getAttribute("open")) !== null,
);
checks.push(
  "public details FR/EN responsive, HTML escaped, unsafe URLs blocked, product FAQ",
);
assert.equal(errors.length, 0, JSON.stringify(errors));
fs.writeFileSync(
  `${output}/second-pass-check.json`,
  JSON.stringify(
    { fixtureOnly: true, views, checks, mutations, errors },
    null,
    2,
  ),
);
console.log(JSON.stringify({ views: views.length, checks, errors }, null, 2));
await browser.close();

import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.CMS_UI_BASE || "http://127.0.0.1:5174",
  out = "../docs/validation-cms";
fs.mkdirSync(out, { recursive: true });
const id = "10000000-0000-4000-8000-000000000002",
  assetId = "10000000-0000-4000-8000-000000000003";
const date = new Date().toISOString();
const t = {
  locale: "fr",
  title: "Contenu de validation",
  slug: "contenu-validation",
  description: "Une description de test pour vérifier les formulaires.",
  excerpt: "Une introduction.",
  body: "Le corps de cet article contient du texte pour les tests.",
  benefits: ["Un bénéfice"],
  features: ["Une fonctionnalité"],
  seo_title: "",
  seo_description: "",
};
const item = {
  id,
  item_type: "product",
  status: "draft",
  visibility: "private",
  featured: false,
  progress_status: "unspecified",
  translations: [t],
  product: [
    {
      product_type: "ebook",
      store_key: "lsv",
      availability: "available",
      price_amount: 15000,
      currency: "XOF",
      cover_image_url: "/images/shop-mockup.png",
      faq: [],
    },
  ],
  categories: [],
  technologies: [],
  media: [],
  links: [],
};
const asset = {
  id: assetId,
  fileName: "test.png",
  mimeType: "image/png",
  fileSize: 1000,
  createdAt: date,
  altText: { fr: "Test" },
  url: "/images/shop-mockup.png",
};
const document = {
  title: "Titre géré",
  intro: "Une introduction gérée",
  sections: [
    {
      id: "section-test",
      type: "image",
      title: "Une section",
      body: "Une présentation du projet.",
      imageUrl: "/images/ceo-souleyman.png",
      imageAlt: "Portrait",
      visible: true,
      items: [],
      linkLabel: "Échanger",
      linkUrl: "/contact",
    },
  ],
};
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [],
  writes = [],
  views = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
let fail = false;
await page.route("**/api/admin/**", async (route) => {
  const r = route.request(),
    u = new URL(r.url());
  if (r.method() !== "GET") {
    writes.push({
      path: u.pathname,
      method: r.method(),
      body: r.headers()["content-type"]?.includes("json")
        ? r.postDataJSON()
        : null,
    });
    return route.fulfill({
      status: fail ? 409 : 200,
      json: fail
        ? { error: "Erreur de validation simulée" }
        : { ok: true, id, key: "uploads/test-cover" },
    });
  }
  let json = u.pathname.endsWith("/site-content")
    ? { draft: { document }, published: null }
    : u.pathname.endsWith("/services")
      ? {
          items: [
            {
              id,
              status: "published",
              sort_order: 0,
              availability: "available",
              featured: true,
              translations: [t],
            },
          ],
        }
      : u.pathname.endsWith("/catalog")
        ? { items: [item] }
        : u.pathname.endsWith("/blog")
          ? {
              posts: [
                {
                  id,
                  status: "draft",
                  featured: false,
                  cover_media_id: null,
                  cover: null,
                  categoryLinks: [],
                  translations: [t],
                },
              ],
            }
          : u.pathname.endsWith("/media")
            ? { items: [asset], capabilities: { update: true, delete: true } }
            : u.pathname.endsWith("/workspace")
              ? { items: [] }
              : u.pathname.endsWith("/messages")
                ? { messages: [] }
                : { items: [] };
  return route.fulfill({ json });
});
async function go(view) {
  await page.goto(`${base}/tests/visual/index.html?view=${view}`, {
    waitUntil: "networkidle",
  });
  await page.locator("h1").first().waitFor();
}
for (const width of [1376, 390]) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of [
    "",
    "users",
    "redirects",
    "testimonials",
    "categories",
    "pages",
    "settings",
    "blog",
    "messages",
    "media",
    "editor",
    "catalog",
    "audit",
    "catalog-new",
    "catalog-edit",
    "site-content",
    "services",
  ]) {
    await go(view);
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    assert.ok(size.scroll <= width, `${view} ${width} overflow ${size.scroll}`);
    views.push({ view, ...size });
    if (["site-content", "services", "catalog-new", "editor"].includes(view))
      await page.screenshot({
        path: `${out}/admin-${view}-${width}.png`,
        fullPage: true,
        animations: "disabled",
      });
  }
}
await page.setViewportSize({ width: 1376, height: 900 });
await go("site-content");
await page
  .getByLabel("Titre principal", { exact: true })
  .fill("Un nouveau titre");
await page.locator('.cms-existing-content>summary').click();
await page.locator('.cms-existing-content textarea').first().fill('Libellé existant modifié');
await page
  .getByRole("button", { name: "Enregistrer le brouillon", exact: true })
  .click();
await page
  .getByRole("status")
  .filter({ hasText: "Brouillon enregistré" })
  .waitFor();
assert.equal(writes.at(-1).body.action, "draft");
assert.equal(writes.at(-1).body.document.title, "Un nouveau titre");
await page
  .getByRole("button", { name: "Publier sur le site", exact: true })
  .click();
await page.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
assert.equal(writes.at(-1).body.action, "publish");
assert.equal(
  writes.at(-1).body.document.elements["text-1"],
  "Libellé existant modifié",
);
checks.push("site page draft and publish submit the edited document");
await page
  .getByRole("button", { name: "Ajouter une section +", exact: true })
  .click();
assert.equal(await page.locator(".cms-section-editor").count(), 2);
await page
  .locator(".cms-section-editor")
  .last()
  .getByLabel("Format")
  .selectOption("faq");
await page.getByRole("button", { name: "Ajouter une question +" }).click();
await page.getByLabel("Question", { exact: true }).fill("Comment commencer ?");
await page.getByLabel("Réponse", { exact: true }).fill("Contactez le studio.");
await page
  .getByRole("button", { name: "Enregistrer le brouillon", exact: true })
  .click();
await page
  .getByRole("status")
  .filter({ hasText: "Brouillon enregistré" })
  .waitFor();
assert.equal(
  writes.at(-1).body.document.sections[1].items[0].title,
  "Comment commencer ?",
);
checks.push("adding a FAQ section and editing its items works");
await go("catalog-new");
await page.locator('select[name="type"]').selectOption("product");
const image = page.locator(".media-image-field").first();
await image.locator("input[type=file]").setInputFiles({
  name: "cover.png",
  mimeType: "image/png",
  buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
});
await image.locator("img").waitFor();
assert.equal(
  await image.locator("img").getAttribute("src"),
  "/api/media/uploads/test-cover",
);
checks.push("product cover direct file upload updates local media preview");
await page.getByLabel("Titre", { exact: true }).fill("Ebook de test");
await page.getByLabel("Slug", { exact: true }).fill("ebook-test");
await page.getByRole("button", { name: /Créer la fiche/ }).click();
await page.waitForTimeout(150);
assert.equal(writes.at(-1).body.coverImageUrl, "/api/media/uploads/test-cover");
assert.equal(writes.at(-1).body.translations[0].title, "Ebook de test");
checks.push("catalog submit includes uploaded cover and translation");
await go("services");
await page.getByRole("button", { name: /Contenu de validation/ }).click();
await page.getByLabel("Titre", { exact: true }).fill("Expertise modifiée");
await page.getByRole("button", { name: /Enregistrer/ }).click();
await page
  .getByRole("status")
  .filter({ hasText: "Expertise enregistrée" })
  .waitFor();
assert.equal(writes.at(-1).method, "PATCH");
assert.equal(writes.at(-1).body.translations[0].title, "Expertise modifiée");
checks.push("service edit submits PATCH with translations");
await go("editor");
await page.getByLabel("Titre de l’article", { exact: true }).fill("Un article");
await page.getByLabel("Slug", { exact: true }).fill("un-article");
await page
  .locator(".editorial-body-editor textarea")
  .fill("Un article suffisamment long pour être publié.");
fail = true;
await page.getByRole("button", { name: /Créer l’article/ }).click();
await page
  .getByRole("alert")
  .filter({ hasText: "Erreur de validation simulée" })
  .waitFor();
assert.equal(
  await page.getByLabel("Titre de l’article", { exact: true }).inputValue(),
  "Un article",
);
checks.push("failed article save displays error and preserves edited form");
assert.equal(errors.length, 0, JSON.stringify(errors));
fs.writeFileSync(
  `${out}/admin-suite-check.json`,
  JSON.stringify(
    {
      scope:
        "isolated components; mocked API responses, not production authentication/storage",
      views,
      checks,
      errors,
    },
    null,
    2,
  ),
);
console.log(
  `PASS ${views.length} admin viewports, ${checks.length} interaction checks.`,
);
await browser.close();

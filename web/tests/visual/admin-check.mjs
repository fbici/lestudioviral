import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const destination = "../docs/validation";
fs.mkdirSync(destination, { recursive: true });
const id = (i) => `10000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const date = new Date().toISOString();
const translation = (title, slug = "contenu-test") => [
  {
    locale: "fr",
    title,
    slug,
    name: title,
    description: "Description fictive destinée à la validation de l’interface.",
    content:
      "Une collaboration de test pour vérifier la lisibilité, la composition et le parcours de modération.",
    sections: [],
  },
];
const catalog = Array.from({ length: 6 }, (_, i) => ({
  id: id(i + 1),
  item_type: i % 2 ? "product" : "project",
  status: i % 3 ? "published" : "draft",
  visibility: "public",
  updated_at: date,
  featured: false,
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
  translations: translation(`Projet de test ${i + 1}`),
}));
const messages = Array.from({ length: 5 }, (_, i) => ({
  id: id(i + 10),
  name: `Contact de test ${i + 1}`,
  email: `contact${i + 1}@example.com`,
  organization: "Organisation fictive",
  subject: [
    "Question sur une collaboration",
    "Demande de partenariat",
    "Un nouveau projet",
    "Accès à une ressource",
    "Retour sur le studio",
  ][i],
  message:
    "Bonjour,\n\nCeci est un message fictif utilisé exclusivement pour vérifier l’interface de la boîte de réception.\n\nBien cordialement,\nContact de test",
  locale: "fr",
  status: i % 2 ? "resolved" : "new",
  created_at: date,
  internal_note: "",
}));
const resources = {
  users: Array.from({ length: 13 }, (_, i) => ({
    id: id(i + 20),
    display_name: `Compte de test ${i + 1}`,
    is_active: i % 3 !== 0,
    last_login_at: i % 2 ? date : null,
  })),
  redirects: Array.from({ length: 5 }, (_, i) => ({
    id: id(i + 40),
    source_path: `/ancien-chemin-${i + 1}`,
    destination_path: `/nouveau-chemin-${i + 1}`,
    status_code: i % 2 ? 302 : 301,
    is_active: i % 2 === 0,
  })),
  testimonials: Array.from({ length: 6 }, (_, i) => ({
    id: id(i + 50),
    author_name: `Auteur de test ${i + 1}`,
    author_role: "Direction de projet",
    organization: "Société fictive",
    status: i % 2 ? "draft" : "published",
    sort_order: i,
    translations: translation("Témoignage de test"),
  })),
  categories: Array.from({ length: 5 }, (_, i) => ({
    id: id(i + 60),
    parent_id: i > 1 ? id(60) : null,
    category_type: "project",
    is_active: true,
    icon: "layers",
    sort_order: i,
    translations: translation(
      [
        "Création numérique",
        "Technologie",
        "Applications mobiles",
        "Intelligence artificielle",
        "Expériences immersives",
      ][i],
    ),
  })),
  settings: [
    {
      id: id(70),
      setting_key: "brand.identity",
      setting_value: {
        name: "Le Studio Viral",
        tagline: "L’innovation prend vie.",
      },
      is_public: true,
      updated_at: date,
    },
  ],
  pages: [
    {
      id: id(80),
      internal_name: "a-propos",
      page_type: "editorial",
      status: "draft",
      translations: translation("Notre vision"),
    },
  ],
  audit: Array.from({ length: 23 }, (_, i) => ({
    id: id(200 + i),
    action: [
      "article.publish",
      "catalog.update",
      "media.upload",
      "category.delete",
      "admin.login",
    ][i % 5],
    entity_type: ["article", "catalog_item", "media", "category", "session"][
      i % 5
    ],
    entity_id: id(300 + i),
    created_at: new Date(Date.now() - i * 3600000).toISOString(),
    admin: i % 4 ? { display_name: `Admin de test ${(i % 3) + 1}` } : null,
    metadata: { testOnly: true },
    ip_address: i % 2 ? "192.0.2.1" : null,
  })),
};
const posts = Array.from({ length: 12 }, (_, i) => ({
  id: id(i + 90),
  status: i % 2 ? "published" : "draft",
  published_at: i % 2 ? date : null,
  translations: translation(
    `Les idées du studio — article de test ${i + 1}`,
    `article-test-${i + 1}`,
  ),
}));
const media = {
  items: Array.from({ length: 10 }, (_, i) => ({
    id: id(i + 110),
    fileName: `visuel-test-${i + 1}.png`,
    mimeType: "image/png",
    fileSize: 1024000,
    altText: { fr: "Visuel de test" },
    createdAt: date,
    url: i % 2 ? "/images/shop-mockup.png" : "/images/hero-clockwork.png",
  })),
};
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1376, height: 900 } });
const errors = [],
  mutations = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("**/api/admin/**", async (route) => {
  const request = route.request(),
    url = new URL(request.url());
  if (request.method() !== "GET") {
    mutations.push({
      url: url.pathname,
      body: request.headers()["content-type"]?.includes("application/json")
        ? request.postDataJSON()
        : null,
      method: request.method(),
    });
    return route.fulfill({ json: { ok: true, id: id(999) } });
  }
  const result = url.pathname.endsWith("/profile")
    ? {
        profile: {
          displayName: "Compte de test",
          jobTitle: "Administrateur",
          bio: "Profil fictif",
          avatarMediaId: null,
          avatarUrl: "",
          createdAt: date,
        },
        editable: true,
      }
    : url.pathname.endsWith("/catalog/stats")
      ? { stats: { products: 3, projects: 3, studio: 0 } }
      : url.pathname.endsWith("/workspace")
        ? { items: resources[url.searchParams.get("resource")] ?? [] }
        : url.pathname.endsWith("/catalog")
          ? { items: catalog }
          : url.pathname.endsWith("/messages")
            ? { messages }
            : url.pathname.endsWith("/blog")
              ? { posts }
              : media;
  await route.fulfill({ json: result });
});
async function go(view) {
  if (!page.url().startsWith("http://127.0.0.1:5174"))
    await page.goto(
      `http://127.0.0.1:5174/tests/visual/index.html?view=${view}`,
      { waitUntil: "domcontentloaded" },
    );
  else
    await page.evaluate((view) => {
      history.pushState({}, "", `?view=${view}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, view);
  await page.waitForTimeout(180);
  await page.locator("h1").waitFor();
  await page.locator(".admin-loading").waitFor({ state: "hidden" });
}
const report = [];
for (const width of (process.env.WIDTHS || "1376,390").split(",").map(Number)) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of [
    "",
    "users",
    "redirects",
    "testimonials",
    "categories",
    "settings",
    "blog",
    "messages",
    "media",
    "editor",
    "catalog",
    "profile",
    "audit",
    "catalog-new",
    "catalog-edit",
  ]) {
    await go(view);
    await page.locator("h1").waitFor();
    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    report.push({ view: view || "dashboard", width, ...overflow });
    console.log(view || "dashboard", width, overflow);
    if (process.env.SCREENSHOTS !== "0")
      await page.screenshot({
        animations: "disabled",
        path: `${destination}/admin-${view || "dashboard"}-${width}.png`,
        fullPage: true,
      });
  }
}
await page.setViewportSize({ width: 1376, height: 900 });
await go("users");
assert.equal(await page.locator("tbody tr").count(), 10);
await page.getByRole("button", { name: "Page suivante", exact: true }).click();
assert.equal(await page.locator("tbody tr").count(), 3);
await page
  .getByPlaceholder("Rechercher un utilisateur…")
  .fill("Compte de test 13");
assert.equal(await page.locator("tbody tr").count(), 1);
await page
  .getByRole("button", { name: "Modifier Compte de test 13", exact: true })
  .click();
await page.locator('input[name="displayName"]').fill("Compte modifié");
await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
assert.ok(
  mutations.some(
    (m) => m.method === "PATCH" && m.body.displayName === "Compte modifié",
  ),
);
await go("redirects");
await page.getByRole("button", { name: "302", exact: true }).click();
assert.equal(await page.locator("tbody tr").count(), 2);
await page
  .getByRole("button", { name: "Nouvelle redirection", exact: true })
  .click();
await page.locator('input[name="sourcePath"]').fill("/test-source");
await page.locator('input[name="destinationPath"]').fill("/test-destination");
await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
assert.ok(
  mutations.some(
    (m) => m.method === "POST" && m.body.sourcePath === "/test-source",
  ),
);
await go("messages");
await page.getByPlaceholder("Rechercher…").fill("partenariat");
assert.equal(await page.locator(".admin-inbox-item").count(), 1);
await page.locator(".admin-inbox-item").click();
await page
  .locator(".admin-internal-note textarea")
  .fill("Note interne de test");
await page.getByRole("button", { name: "Enregistrer la note" }).click();
assert.ok(
  mutations.some((m) => m.body.internalNote === "Note interne de test"),
);
await go("media");
await page.getByPlaceholder("Rechercher un fichier…").fill("visuel-test-10");
assert.equal(await page.locator(".admin-media-card").count(), 1);
await go("categories");
await page.getByRole("button", { name: /Applications mobiles/ }).click();
assert.equal(
  await page.locator('.category-editor input[name="name"]').inputValue(),
  "Applications mobiles",
);
fs.writeFileSync(
  `${destination}/admin-check.json`,
  JSON.stringify(
    {
      report,
      errors,
      checks: [
        "users pagination",
        "users search",
        "users PATCH payload",
        "redirects code filter",
        "redirects POST payload",
        "inbox search",
        "internal note PATCH payload",
        "media search",
        "category selection",
      ],
      mutations,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify(
    {
      overflow: report.filter((r) => r.scroll > r.width),
      errors,
      views: report.length,
      mutations: mutations.length,
    },
    null,
    2,
  ),
);
assert.equal(
  report.filter((r) => r.scroll > r.width).length,
  0,
  "Horizontal page overflow",
);
assert.equal(errors.length, 0, "Uncaught browser error");
await browser.close();

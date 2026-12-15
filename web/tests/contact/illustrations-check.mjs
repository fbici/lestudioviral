import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const out = "../docs/validation-i18n-services";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  views = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const width of [1376, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const locale of ["fr", "en"])
      for (const kind of ["illustrated-expertise", "expertise-catalog"]) {
        const view = `detail-${kind}-${locale}`;
        await page.goto(
          `http://127.0.0.1:5174/tests/visual/index.html?view=${view}`,
          { waitUntil: "networkidle" },
        );
        const image = page.locator(
          kind === "illustrated-expertise"
            ? ".expertise-detail-illustration"
            : ".expertise-card-illustration",
        );
        await image.waitFor();
        assert.ok(
          await image.evaluate(async (img) => {
            await img.decode();
            return img.naturalWidth > 0;
          }),
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${view} overflow at ${width}`,
        );
        if (kind === "expertise-catalog") {
          assert.equal(await page.locator(".lux-expertise-card").count(), 2);
          assert.equal(await image.count(), 1);
          assert.equal(
            await page
              .locator(".lux-expertise-card")
              .first()
              .getAttribute("href"),
            locale === "en"
              ? "/en/expertise/image-service"
              : "/expertises/image-service",
          );
          await page
            .getByRole("button", {
              name: locale === "en" ? "Development" : "Développement",
              exact: true,
            })
            .click();
          assert.equal(await page.locator(".lux-expertise-card").count(), 1);
        } else if (width <= 600) {
          const title = await page.locator("h1").boundingBox(),
            box = await image.boundingBox();
          assert.ok(
            box.y >= title.y + title.height - 2,
            "Mobile illustration below heading",
          );
        }
        if ([1376, 390].includes(width))
          await page.screenshot({
            path: `${out}/${view}-${width}.png`,
            fullPage: true,
            animations: "disabled",
          });
        views.push({ view, width });
      }
  }
  checks.push(
    "16 service detail/catalog responsive views across FR/EN; chosen image loaded, no-image state retained, filters localized, mobile stacking and links correct",
  );
  const id = "8f43c3d7-5a52-4d9c-9c33-98b0e460731a",
    asset = "a2e446ea-c75c-49fa-867b-12c31cfcc892";
  let enabled = true;
  const writes = [];
  await page.route("**/api/admin/services", async (route) => {
    if (route.request().method() !== "GET") {
      writes.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true, id } });
    }
    return route.fulfill({
      json: {
        illustrationsEnabled: enabled,
        items: [
          {
            id,
            status: "published",
            featured: true,
            sort_order: 0,
            availability: "available",
            illustration_media_id: asset,
            illustration: { storage_key: "uploads/illustrated-service" },
            translations: [
              {
                locale: "fr",
                title: "Expertise illustrée",
                slug: "expertise-illustree",
                description: "Une description",
                benefits: [],
                seo_title: "",
                seo_description: "",
              },
              {
                locale: "en",
                title: "Illustrated expertise",
                slug: "illustrated-expertise",
                description: "A description",
                benefits: [],
                seo_title: "",
                seo_description: "",
              },
            ],
          },
        ],
      },
    });
  });
  await page.route("**/api/media/**", (route) =>
    route.fulfill({ path: "public/images/studio-interior.jpg" }),
  );
  await page.route("**/api/admin/media", async (route) => {
    if (route.request().method() === "POST") {
      await new Promise((r) => setTimeout(r, 180));
      return route.fulfill({
        json: { id: asset, key: "uploads/illustrated-service" },
      });
    }
    return route.fulfill({
      json: {
        items: [
          {
            id: asset,
            url: "/images/studio-interior.jpg",
            fileName: "studio.jpg",
            mimeType: "image/jpeg",
          },
        ],
      },
    });
  });
  await page.setViewportSize({ width: 1376, height: 1000 });
  await page.goto(
    "http://127.0.0.1:5174/tests/visual/index.html?view=services",
    { waitUntil: "networkidle" },
  );
  await page.getByRole("button", { name: "Expertise illustrée" }).click();
  await page
    .getByRole("img", { name: "Aperçu : Illustration de l’expertise" })
    .waitFor();
  await page.getByRole("button", { name: "Retirer", exact: true }).click();
  await page.getByRole("button", { name: "Enregistrer l’expertise" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Expertise enregistrée" })
    .waitFor();
  assert.equal(writes.at(-1).illustrationMediaId, "");
  assert.equal(writes.at(-1).translations.length, 2);
  await page
    .getByLabel("Importer : Illustration de l’expertise")
    .setInputFiles("public/images/studio-interior.jpg");
  await page.waitForFunction(
    () =>
      !Array.from(document.querySelectorAll("button")).find((b) =>
        b.textContent.includes("Enregistrer l’expertise"),
      ).disabled,
  );
  await page.getByRole("button", { name: "Enregistrer l’expertise" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Expertise enregistrée" })
    .waitFor();
  assert.equal(writes.at(-1).illustrationMediaId, asset);
  assert.equal(writes.at(-1).translations.length, 2);
  await page.screenshot({
    path: `${out}/admin-service-illustration.png`,
    fullPage: true,
    animations: "disabled",
  });
  checks.push(
    "Admin saved illustration loads; explicit removal and direct upload save correct asset ID while preserving both translations",
  );
  enabled = false;
  await page.reload({ waitUntil: "networkidle" });
  await page
    .getByText("Pour activer les images, appliquez la migration", {
      exact: false,
    })
    .waitFor();
  assert.equal(
    await page.getByLabel("Importer : Illustration de l’expertise").count(),
    0,
  );
  checks.push(
    "Missing migration is explained in admin rather than silently discarding an image or hiding existing offers",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/illustrations.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks,
        errors,
        scope:
          "Isolated UI and mocked authenticated API, no real upload or database changes",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} illustrated expertise views + upload/removal/migration checks`,
  );
} finally {
  await browser.close();
}

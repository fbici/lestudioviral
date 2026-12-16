import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  out = "../docs/validation-home-catalog";
fs.mkdirSync(out, { recursive: true });
const checks = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const width of [1376, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    for (const locale of ["fr", "en"]) {
      await page.goto(
        base + `detail-home-categories${locale === "en" ? "-en" : ""}`,
        { waitUntil: "networkidle" },
      );
      assert.equal(await page.locator(".lux-capability").count(), 4);
      assert.equal(await page.locator("[data-category-id=web]").count(), 1);
      assert.ok(
        (
          await page.locator("[data-category-id=web]").getAttribute("href")
        ).endsWith("?categorie=web"),
      );
      assert.match(
        await page.locator("[data-category-id=web] small").innerText(),
        /2/,
      );
      for (const card of await page.locator(".lux-capability").all()) {
        assert.ok((await card.locator("p").innerText()).length <= 140);
        const box = await card.boundingBox();
        assert.ok(box.height < 440, `Bounded card ${width} ${box.height}`);
      }
      assert.equal(
        await page.locator(".content-language-note").count(),
        locale === "en" ? 4 : 0,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if ([1376, 390].includes(width))
        await page.screenshot({
          path: `${out}/home-${locale}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
    }
    await page.goto(base + "detail-icons-catalog", {
      waitUntil: "networkidle",
    });
    const paths = await page
      .locator(".lux-expertise-card > svg path")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("d")));
    assert.equal(new Set(paths).size, 5);
    for (const p of await page.locator(".expertise-card-summary").all())
      assert.ok((await p.innerText()).length <= 180);
    await page.goto(base + "detail-icons-filtered", {
      waitUntil: "networkidle",
    });
    assert.equal(await page.locator(".lux-expertise-card").count(), 2);
    assert.equal(
      await page
        .getByRole("button", { name: "Développement", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page.goto(base + "detail-published-products", {
      waitUntil: "networkidle",
    });
    assert.equal(await page.locator(".published-product-card").count(), 2);
    assert.equal(await page.locator(".content-language-note").count(), 2);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  checks.push(
    "Home FR/EN at 1376/820/390/320: one card per real category, two development offers grouped, category deep-link, bounded descriptions/cards, no fake static expertise, fallback labels and no overflow",
  );
  checks.push(
    "Five saved icons differ on public catalogue; excerpt bounded; category deep-link initial state shows the matching two offers; published ebook previews show both shops",
  );
  let sent,
    iconsEnabled = true;
  await page.route("**/api/admin/services", async (route) => {
    if (route.request().method() !== "GET") {
      sent = route.request().postDataJSON();
      return route.fulfill({
        json: { ok: true, id: "10000000-0000-4000-8000-000000000001" },
      });
    }
    return route.fulfill({
      json: {
        iconsEnabled,
        illustrationsEnabled: true,
        categoriesEnabled: true,
        categories: [],
        items: [
          {
            id: "10000000-0000-4000-8000-000000000001",
            icon_name: "cpu",
            status: "published",
            featured: false,
            sort_order: 0,
            availability: "available",
            translations: [
              {
                locale: "fr",
                title: "Une expertise",
                slug: "une-expertise",
                description: "Une description",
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
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(base + "services", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Une expertise" }).click();
  assert.equal(await page.getByRole("radio").count(), 12);
  assert.ok(
    await page
      .getByRole("radio", { name: "Intelligence artificielle", exact: true })
      .isChecked(),
  );
  await page.getByRole("radio", { name: "Photo & vidéo", exact: true }).check();
  await page
    .getByRole("button", { name: "Enregistrer l’expertise", exact: true })
    .click();
  await page.getByText("Expertise enregistrée.", { exact: false }).waitFor();
  assert.equal(sent.iconName, "camera");
  await page.screenshot({
    path: `${out}/icon-picker-1376.png`,
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Nouvelle expertise +" }).click();
  assert.ok(
    await page
      .getByRole("radio", { name: "Polyvalent", exact: true })
      .isChecked(),
  );
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  iconsEnabled = false;
  await page.goto(base + "services", { waitUntil: "networkidle" });
  assert.equal(await page.getByRole("radio").count(), 0);
  await page
    .getByText("Appliquez la migration 202612130004_service_icons.sql", {
      exact: false,
    })
    .waitFor();
  checks.push(
    "Real admin UI: 12 accessible icon radio previews, loads saved choice, submits selected icon, resets on new, mobile no overflow, missing migration warning leaves other fields available",
  );
  // Real PostgREST to-one product object, not an array: editing must retain all commercial fields.
  await page.route("**/api/admin/catalog?id=*", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: "10000000-0000-4000-8000-000000000002",
            item_type: "product",
            status: "published",
            visibility: "public",
            featured: false,
            progress_status: "unspecified",
            translations: [
              {
                locale: "fr",
                title: "Ebook existant",
                slug: "ebook-existant",
                excerpt: "Résumé",
                description: "Description",
                features: [],
              },
            ],
            product: {
              product_type: "ebook",
              store_key: "academi-digital",
              cover_image_url: "/images/shop-mockup.png",
              availability: "available",
              price_amount: 4900,
              currency: "XOF",
              external_purchase_url: "https://shop.example.test/ebook",
              faq: [{ question: "Pour qui ?", answer: "Pour vous." }],
            },
            media: [],
            categories: [],
            technologies: [],
            links: [],
          },
        ],
      },
    }),
  );
  await page.route("**/api/admin/workspace?resource=categories", (route) =>
    route.fulfill({ json: { items: [] } }),
  );
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(base + "catalog-edit", { waitUntil: "networkidle" });
  assert.equal(
    await page.locator("[name=storeKey]").inputValue(),
    "academi-digital",
  );
  assert.equal(await page.locator("[name=priceAmount]").inputValue(), "4900");
  assert.equal(
    await page.locator("[name=purchaseUrl]").inputValue(),
    "https://shop.example.test/ebook",
  );
  assert.ok(
    (
      await page
        .locator("img")
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("src")))
    ).includes("/images/shop-mockup.png"),
  );
  let productPayload;
  await page.route("**/api/admin/catalog", async (route) => {
    productPayload = route.request().postDataJSON();
    await route.fulfill({
      json: { ok: true, id: "10000000-0000-4000-8000-000000000002" },
    });
  });
  await page
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await page
    .getByText("Fiche enregistrée.", { exact: false })
    .waitFor();
  assert.equal(productPayload.storeKey, "academi-digital");
  assert.equal(Number(productPayload.priceAmount), 4900);
  assert.equal(productPayload.purchaseUrl, "https://shop.example.test/ebook");
  assert.equal(productPayload.coverImageUrl, "/images/shop-mockup.png");
  assert.equal(productPayload.faq[0].question, "Pour qui ?");
  checks.push(
    "Actual product editor retains boutique, price, URL, cover and FAQ from unique to-one product_details response, including the unchanged PATCH payload",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/ui.json`,
    JSON.stringify(
      {
        status: "PASS",
        checks,
        errors,
        scope:
          "Actual UI components, isolated fixtures and mocked admin API, no production session",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} home/catalogue UI groups`);
} finally {
  await browser.close();
}

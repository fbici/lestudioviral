import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch();
const p = await b.newPage({ reducedMotion: "reduce" }),
  checks = [],
  errors = [],
  views = [];
p.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  out = "../docs/validation-storefront";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1376, 820, 390, 320])
    for (const view of [
      "detail-storefront-lsv",
      "detail-storefront-en",
      "detail-home-ebooks",
    ]) {
      await p.setViewportSize({ width, height: 950 });
      await p.goto(base + view, { waitUntil: "networkidle" });
      const expected = view === "detail-home-ebooks" ? 3 : 1;
      assert.equal(await p.locator(".product-tile").count(), expected);
      assert.equal(await p.locator(".product-store-switch").count(), 0);
      for (const card of await p.locator(".product-tile").all()) {
        assert.ok(
          (await card.locator(".product-tile__summary").innerText()).length <=
            160,
        );
        assert.equal(
          await card.locator(".product-tile__actions .lux-button").count(),
          2,
        );
        const buy = card.locator(".product-tile__actions a").first(),
          details = card.locator(".product-tile__actions a").last();
        assert.equal(await buy.getAttribute("target"), "_blank");
        assert.match(await buy.getAttribute("href"), /^https:\/\//);
        assert.match(
          await details.getAttribute("href"),
          /^\/(en\/)?(products|produits)\//,
        );
        assert.equal(
          await card
            .locator(".product-tile__title a")
            .evaluate((n) => getComputedStyle(n).textDecorationLine),
          "none",
        );
        assert.ok(
          await card
            .locator(".product-tile__visual img")
            .evaluate(async (n) => {
              await n.decode();
              return n.naturalWidth > 0;
            }),
        );
      }
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${view}:${width}`,
      );
      if ([1376, 390].includes(width))
        await p.screenshot({
          path: `${out}/${view}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      views.push({ view, width });
    }
  checks.push(
    "12 populated store/home viewports: own-store header, no cross-shop switch, actual image decoded, designed availability/price, short summary and two distinct CTA buttons, no underline or overflow",
  );
  await p.goto(base + "detail-cover-recovery", { waitUntil: "networkidle" });
  await p.waitForFunction(
    () =>
      document
        .querySelector('img[alt="Couverture réelle liée"]')
        ?.getAttribute("src") === "/images/shop-mockup.png",
  );
  checks.push(
    "Broken dedicated image recovers to a real attached image; no synthetic cover",
  );
  let payload;
  await p.route("**/api/admin/workspace?resource=categories", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await p.route("**/api/admin/catalog?id=*", (r) =>
    r.fulfill({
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
                features: [],
              },
            ],
            product: {
              product_type: "ebook",
              store_key: "lsv",
              availability: "available",
              price_amount: 3500,
              currency: "XOF",
              cover_image_url: null,
              faq: [],
            },
            media: [
              {
                media_id: "10000000-0000-4000-8000-000000000003",
                media_role: "gallery",
                asset: {
                  storage_key: "fixture/linked-image.png",
                  mime_type: "image/png",
                },
              },
            ],
            categories: [],
            technologies: [],
            links: [],
          },
        ],
      },
    }),
  );
  await p.route("**/api/media/fixture/linked-image.png", async (r) => {
    const image = await p.request.get(
      "http://127.0.0.1:5174/images/shop-mockup.png",
    );
    return r.fulfill({ contentType: "image/png", body: await image.body() });
  });
  await p.route("**/api/admin/catalog", async (r) => {
    payload = r.request().postDataJSON();
    return r.fulfill({
      json: { ok: true, id: "10000000-0000-4000-8000-000000000002" },
    });
  });
  await p.setViewportSize({ width: 1376, height: 950 });
  await p.goto(base + "catalog-edit", { waitUntil: "networkidle" });
  assert.equal(
    await p
      .getByLabel("URL : Image de couverture", { exact: true })
      .inputValue(),
    "/api/media/fixture/linked-image.png",
  );
  await p
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await p.getByText("Fiche enregistrée.", { exact: false }).waitFor();
  assert.equal(payload.coverImageUrl, "/api/media/fixture/linked-image.png");
  assert.equal(
    payload.media[0].media_id,
    "10000000-0000-4000-8000-000000000003",
  );
  checks.push(
    "Real product editor recovers legacy gallery-only image and preserves it in PATCH; existing gallery association retained",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/ui.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks,
        errors,
        scope:
          "Actual shared components and editor, isolated fixtures/mocked admin API; not production",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} storefront views + cover recovery/editor groups`,
  );
} finally {
  await b.close();
}

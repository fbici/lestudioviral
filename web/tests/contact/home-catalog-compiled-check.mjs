import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  views = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const width of [1376, 390, 320])
    for (const route of [
      "/",
      "/en",
      "/expertises?categorie=unclassified",
      "/en/expertise?categorie=unclassified",
      "/boutique",
      "/en/shop",
      "/produits",
      "/en/products",
      "/produits?boutique=lsv",
      "/en/products?boutique=academi-digital",
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const r = await page.goto("http://127.0.0.1:5173" + route, {
        waitUntil: "networkidle",
        timeout: 60000,
      });
      assert.equal(r.status(), 200, route);
      assert.equal(await page.locator("#site-content h1").count(), 1, route);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} ${width}`,
      );
      if (route === "/" || route === "/en") {
        assert.equal(await page.locator(".lsv-mechanism__wheel").count(), 10);
        if (width <= 680) {
          const positions = [];
          for (const selector of [
            ".lux-home__intro",
            ".lux-home__mechanism",
            ".home-expertises",
            ".lux-principles",
            ".lux-home__projects",
            ".lux-home__closing",
            ".home-discoveries",
            ".managed-page-sections",
          ]) {
            const locator = page.locator(selector).first();
            if (await locator.count())
              positions.push(
                await locator.evaluate((n) => n.getBoundingClientRect().top),
              );
          }
          assert.deepEqual(
            positions,
            [...positions].sort((a, b) => a - b),
            "Mobile hero/mechanism/cards order",
          );
        }
      }
      if (route.startsWith("/produits?") || route.startsWith("/en/products?")) {
        assert.equal(await page.locator(".product-store-switch").count(), 0);
        assert.equal(await page.locator(".storefront-hero h1").count(), 1);
      }
      if (route === "/produits" || route === "/en/products")
        assert.ok(
          page.url().endsWith(route === "/produits" ? "/boutique" : "/en/shop"),
        );
      views.push({ route, width, status: r.status() });
    }
  assert.deepEqual(errors, []);
  fs.mkdirSync("../docs/validation-home-catalog", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-home-catalog/compiled.json",
    JSON.stringify(
      {
        status: "PASS",
        views,
        errors,
        scope:
          "Production build without production data/secrets; routes, parameter forwarding, store navigation, preserved mechanism and responsive layout",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${views.length} compiled home/catalogue views`);
} finally {
  await browser.close();
}

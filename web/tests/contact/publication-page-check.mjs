import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
const server = await createServer({
  configFile: false,
  plugins: [react()],
  server: { middlewareMode: true },
  resolve: {
    alias: {
      "next/link": path.resolve("tests/visual/link.tsx"),
      "next/navigation": path.resolve("tests/visual/navigation.ts"),
    },
  },
});
const previous = globalThis.fetch;
const checks = [];
const queries = [];
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only";
function elements(node, result = []) {
  if (!node) return result;
  if (Array.isArray(node)) {
    node.forEach((x) => elements(x, result));
    return result;
  }
  if (typeof node === "object" && node.props) {
    result.push(node);
    elements(node.props.children, result);
  }
  return result;
}
try {
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    queries.push(url);
    if (url.pathname.endsWith("catalog_items"))
      return Response.json(
        ["lsv", "academi-digital"].map((key, i) => ({
          id: key,
          item_type: "product",
          translation: [
            {
              locale: "fr",
              title: `Ebook ${key}`,
              slug: `ebook-${i}`,
              excerpt: "Aperçu",
              description: "Description",
              features: [],
            },
          ],
          product: {
            product_type: "ebook",
            store_key: key,
            cover_image_url: "/images/shop-mockup.png",
            availability: "available",
            price_amount: 5000,
            currency: "XOF",
            faq: [],
            external_purchase_url: `https://shop.example.test/${key}`,
          },
        })),
      );
    return Response.json([]);
  };
  const { default: ProductsPage } = await server.ssrLoadModule(
    "/app/produits/page.tsx",
  );
  for (const locale of ["fr", "en"])
    for (const store of [undefined, "lsv", "academi-digital"]) {
      if (!store) {
        await assert.rejects(
          () => ProductsPage({ locale, searchParams: Promise.resolve({}) }),
          new RegExp(
            `TEST_REDIRECT:${locale === "en" ? "/en/shop" : "/boutique"}`,
          ),
        );
        continue;
      }
      const tree = await ProductsPage({
        locale,
        searchParams: Promise.resolve({ boutique: store }),
      });
      const cards = elements(tree).find((e) => e.type?.name === "ProductCards");
      assert.equal(cards.props.items.length, 1);
      assert.equal(cards.props.items[0].storeKey, store);
      assert.equal(
        elements(tree).filter(
          (e) => e.props.className === "product-store-switch",
        ).length,
        0,
      );
    }
  checks.push(
    "Actual FR/EN storefront pages only show the selected shop, with no cross-shop switch; unscoped /produits redirects to the two-shop portal",
  );
  const { default: ShopPage } = await server.ssrLoadModule(
    "/app/boutique/page.tsx",
  );
  queries.length = 0;
  const portal = await ShopPage({ locale: "fr" });
  assert.ok(!queries.some((u) => u.pathname.endsWith("catalog_items")));
  assert.equal(
    elements(portal).filter((e) =>
      ["ProductCards", "ProductPreviewGrid"].includes(e.type?.name),
    ).length,
    0,
  );
  const { HomeDiscoveries } = await server.ssrLoadModule(
    "/components/home-discoveries.tsx",
  );
  queries.length = 0;
  const fixtureFetch = globalThis.fetch;
  globalThis.fetch = async (input, ...rest) => {
    const response = await fixtureFetch(input, ...rest);
    if (new URL(String(input)).pathname.endsWith("catalog_items")) {
      const rows = await response.json();
      return Response.json(
        Array.from({ length: 7 }, (_, i) => ({
          ...rows[i % 2],
          id: `ebook-${i}`,
        })),
      );
    }
    return response;
  };
  const home = await HomeDiscoveries({ locale: "en" });
  globalThis.fetch = fixtureFetch;
  const cards = elements(home).find((e) => e.type?.name === "ProductCards");
  assert.equal(cards.props.items.length, 3);
  assert.equal(cards.props.variant, "home");
  const q = queries.find((u) =>
    u.pathname.endsWith("catalog_items"),
  ).searchParams;
  assert.equal(q.get("limit"), "3");
  assert.equal(q.get("product.product_type"), "ilike.ebook");
  assert.equal(
    q.get("order"),
    "featured.desc,published_at.desc.nullslast,id.asc",
  );
  checks.push(
    "Two-shop portal performs no product query and renders no ebooks; real homepage selects at most three ebooks, prioritising featured then newest publications",
  );
  const { default: ProjectsPage } = await server.ssrLoadModule(
    "/app/projets/page.tsx",
  );
  for (const locale of ["fr", "en"]) {
    queries.length = 0;
    await ProjectsPage({ locale, searchParams: Promise.resolve({}) });
    const q = queries.find((u) =>
      u.pathname.endsWith("catalog_items"),
    ).searchParams;
    assert.equal(q.get("item_type"), "in.(project,experiment)");
    assert.equal(
      q.get("translation.locale"),
      locale === "en" ? "in.(en,fr)" : "eq.fr",
    );
  }
  checks.push(
    "Actual ProjectsPage FR/EN requests only projects/experiments, not shop products or creative Studio content; English publication preference preserved",
  );
  fs.mkdirSync("../docs/validation-home-catalog", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-home-catalog/pages.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope:
          "Actual async page/component trees and repositories; simulated REST responses, no production data",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} real public page groups`);
} finally {
  globalThis.fetch = previous;
  await server.close();
}

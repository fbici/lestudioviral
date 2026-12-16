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
      const tree = await ProductsPage({
        locale,
        searchParams: Promise.resolve({ boutique: store }),
      });
      const cards = elements(tree).filter(
        (e) => e.props.className === "product-showcase-card",
      );
      assert.equal(cards.length, store ? 1 : 2, `${locale}:${store}`);
      const text = JSON.stringify(cards, (k, v) =>
        typeof v === "function" ? v.name : v,
      );
      if (store) assert.ok(text.includes(`Ebook ${store}`));
    }
  checks.push(
    "Actual ProductsPage FR/EN trees show both shops by default, exact selected shop when filtered; real repository receives to-one product objects",
  );
  const { default: ShopPage } = await server.ssrLoadModule(
    "/app/boutique/page.tsx",
  );
  const shop = await ShopPage({ locale: "fr" });
  const grid = elements(shop).find(
    (e) => e.type?.name === "ProductPreviewGrid",
  );
  assert.equal(grid.props.items.length, 2);
  const { HomeDiscoveries } = await server.ssrLoadModule(
    "/components/home-discoveries.tsx",
  );
  const home = await HomeDiscoveries({ locale: "en" });
  assert.equal(
    elements(home).filter((e) => e.props.className === "home-discovery-card")
      .length,
    2,
  );
  checks.push(
    "Actual boutique page includes published previews from both shops; actual home discovery section receives both published ebooks without requiring featured status",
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

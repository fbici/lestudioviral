import assert from "node:assert/strict";
import fs from "node:fs";
import {
  listProducts,
  getProduct,
  listExpertises,
  getExpertise,
  type Expertise,
} from "../../features/offers/repository";
import { listCatalog } from "../../features/catalog/repository";
import { oneRelation } from "../../lib/supabase/relation";
import {
  groupExpertises,
  shortDescription,
} from "../../features/offers/presentation";
import { expertiseIcon, expertiseIcons } from "../../features/offers/icons";
const checks: string[] = [];
const originalFetch = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fictional-anon";
const translation = {
  locale: "fr",
  title: "Ebook de test",
  slug: "ebook-test",
  excerpt: "Une ressource",
  description: "Contenu complet",
  features: [],
};
const product = {
  product_type: "ebook",
  store_key: "academi-digital",
  cover_image_url: "/api/media/fixture-cover",
  availability: "available",
  price_amount: 4900,
  currency: "XOF",
  external_purchase_url: "https://shop.example.test/ebook",
  faq: [{ question: "Pour qui ?", answer: "Pour les créateurs." }],
};
let shape: "object" | "array" | "missing" = "object",
  missingIcon = false;
try {
  globalThis.fetch = (async (input: unknown) => {
    const url = new URL(String(input)),
      p = url.searchParams;
    assert.equal(p.get("status"), "eq.published");
    if (url.pathname.endsWith("service_offers")) {
      if (missingIcon && p.get("select")?.includes("icon_name"))
        return Response.json({}, { status: 400 });
      return Response.json([
        {
          id: "offer",
          featured: true,
          icon_name: missingIcon ? undefined : "camera",
          translation: [{ ...translation, benefits: [] }],
          categoryLinks: [
            {
              category: {
                id: "design",
                is_active: true,
                sort_order: 2,
                translations: [
                  { locale: "fr", name: "Design", slug: "design" },
                ],
              },
            },
          ],
        },
      ]);
    }
    assert.equal(p.get("visibility"), "eq.public");
    assert.ok(p.get("or")?.includes("published_at.lte."));
    assert.equal(p.get("item_type"), "eq.product");
    return Response.json(
      [
        {
          id: "ebook",
          item_type: "product",
          translation: [translation],
          product:
            shape === "array" ? [product] : shape === "object" ? product : null,
        },
      ],
      { headers: { "content-range": "0-0/1" } },
    );
  }) as typeof fetch;
  for (const current of ["object", "array"] as const) {
    shape = current;
    for (const locale of ["fr", "en"] as const) {
      const items = (await listProducts(locale)).items;
      assert.equal(items.length, 1, current);
      assert.equal(items[0].storeKey, "academi-digital");
      assert.equal(items[0].price?.amount, 4900);
      assert.equal(items[0].coverImageUrl, product.cover_image_url);
      assert.equal(items[0].purchaseUrl, product.external_purchase_url);
      assert.equal(items[0].contentLocale, "fr");
      assert.equal((await getProduct("ebook-test", locale))?.faq.length, 1);
      assert.equal(
        (await listCatalog({ locale, type: "product" })).items[0].product
          ?.store_key,
        "academi-digital",
      );
    }
  }
  checks.push(
    "Real public repositories retain unique to-one product objects and legacy arrays, in FR and EN fallback; store, cover, price, purchase URL and FAQ preserved",
  );
  shape = "missing";
  assert.equal((await listProducts("fr")).items.length, 0);
  assert.equal(await getProduct("ebook-test", "fr"), null);
  assert.equal(oneRelation(null), null);
  assert.equal(oneRelation([]), null);
  checks.push(
    "Missing product relation stays absent; queries retain publication, public visibility and scheduling gates",
  );
  const offer = (await listExpertises("fr")).items[0];
  assert.equal(offer.iconName, "camera");
  assert.equal((await getExpertise("offer", "fr"))?.iconName, "camera");
  missingIcon = true;
  const legacy = (await listExpertises("fr")).items[0];
  assert.equal(legacy.iconName, "layers");
  assert.equal(legacy.categories?.[0].id, "design");
  assert.equal(expertiseIcon("<svg>"), "layers");
  assert.equal(expertiseIcons.length, 12);
  checks.push(
    "Saved service icon mapped on list/detail; absent icon migration degrades to neutral icon without losing actual categories",
  );
  const long =
    "Une description longue à afficher uniquement sur la fiche complète. ".repeat(
      80,
    );
  const summary = shortDescription(long);
  assert.ok(summary.length <= 140);
  assert.ok(summary.endsWith("…"));
  assert.ok(!summary.includes("<"));
  assert.equal(shortDescription(null), "");
  assert.equal(
    shortDescription("## Un **vrai** [lien](https://example.test)"),
    "Un vrai lien",
  );
  const category = (id: string, sortOrder: number) => ({
    id,
    name: id,
    slug: id,
    sortOrder,
  });
  const mk = (
    id: string,
    categories: Expertise["categories"],
    featured = false,
  ): Expertise => ({
    id,
    title: id,
    slug: id,
    description: long,
    featured,
    benefits: [],
    categories,
    iconName: "code",
  });
  const groups = groupExpertises([
    mk("web1", [category("web", 2)]),
    mk("web2", [category("web", 2)], true),
    mk("ia", [category("ia", 1)]),
    mk("multi", [category("web", 2), category("design", 3)]),
    mk("other", []),
  ]);
  assert.deepEqual(
    groups.map((g) => g.id),
    ["ia", "web", "design", "unclassified"],
  );
  assert.equal(groups[1].representative.id, "web2");
  assert.equal(groups[1].items.length, 3);
  assert.equal(groups[0].items.length, 1);
  checks.push(
    "Homepage grouping uses category IDs/order and one featured representative per real category; multi-category and unclassified offers explicit; excerpts bounded at word boundaries",
  );
} finally {
  globalThis.fetch = originalFetch;
}
fs.mkdirSync("../docs/validation-home-catalog", { recursive: true });
fs.writeFileSync(
  "../docs/validation-home-catalog/repositories.json",
  JSON.stringify(
    {
      status: "PASS",
      checks,
      scope:
        "Real repositories; mocked PostgREST-compatible object/array shapes, not production data",
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} catalogue/home repository groups`);

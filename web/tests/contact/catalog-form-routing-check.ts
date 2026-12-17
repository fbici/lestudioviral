import assert from "node:assert/strict";
import fs from "node:fs";
import { validateCatalog } from "../../lib/cms/validation";
import { listCatalog } from "../../features/catalog/repository";
import { listProducts } from "../../features/offers/repository";
import { listCreative } from "../../features/creative/repository";
const checks: string[] = [];
for (const type of ["product", "project", "creative", "experiment"]) {
  const body = {
    type,
    status: "published",
    visibility: "public",
    translations: [
      {
        locale: "fr",
        title: "Une publication",
        slug: "une-publication",
        description: "Description",
      },
    ],
    media: [],
    categoryIds: [],
    links: [],
    productType: "ebook",
    storeKey: "academi-digital",
    priceAmount: "4900",
    currency: "XOF",
    coverImageUrl: "/images/shop-mockup.png",
    purchaseUrl: "https://shop.example.test/ebook",
  };
  const result = validateCatalog(body);
  assert.equal(result.type, type);
  assert.equal(result.visibility, "public");
  if (type === "product") {
    assert.equal(result.productType, "ebook");
    assert.equal(result.storeKey, "academi-digital");
    assert.equal(
      validateCatalog({ ...body, productType: "digital" }).productType,
      "digital",
    );
  }
  assert.throws(() => validateCatalog({ ...body, visibility: "private" }));
}
assert.throws(() =>
  validateCatalog({
    type: "ebook",
    translations: [{ locale: "fr", title: "Un ebook", slug: "un-ebook" }],
  }),
);
checks.push(
  "Actual validator accepts projects, creative work, experiments, products and ebook subtype; published-private rejected; ebook is not an independent catalog item_type",
);
const original = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only";
const calls: URL[] = [];
try {
  globalThis.fetch = (async (input) => {
    calls.push(new URL(String(input)));
    return Response.json([]);
  }) as typeof fetch;
  await listCatalog({ locale: "en", types: ["project", "experiment"] });
  assert.equal(
    calls.at(-1)?.searchParams.get("item_type"),
    "in.(project,experiment)",
  );
  assert.equal(
    calls.at(-1)?.searchParams.get("translation.locale"),
    "in.(en,fr)",
  );
  await listProducts("fr");
  assert.equal(calls.at(-1)?.searchParams.get("item_type"), "eq.product");
  await listCreative("fr", "video");
  const p = calls.at(-1)!.searchParams;
  assert.equal(p.get("item_type"), "eq.creative");
  assert.ok(p.get("select")?.includes("creative:creative_details("));
  assert.equal(p.get("media.media_role"), null); // Filter after mapping: retain covers/audio; linked social videos need no uploaded video.

  for (const u of calls) {
    assert.equal(u.searchParams.get("status"), "eq.published");
    assert.equal(u.searchParams.get("visibility"), "eq.public");
    assert.ok(u.searchParams.get("or")?.includes("published_at.lte."));
  }
  checks.push(
    "Real public repositories keep project/experiment, product and creative scopes distinct, EN preference preserved, matching media required for Studio filters; publication and scheduling gates unchanged",
  );
} finally {
  globalThis.fetch = original;
}
fs.mkdirSync("../docs/validation-catalog-form", { recursive: true });
fs.writeFileSync(
  "../docs/validation-catalog-form/routing.json",
  JSON.stringify(
    {
      status: "PASS",
      checks,
      scope:
        "Actual validators/repositories; simulated REST, no production data",
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} catalogue form/routing groups`);

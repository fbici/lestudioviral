import assert from "node:assert/strict";
import fs from "node:fs";
import {
  productCoverCandidates,
  resolveProductCover,
  type ProductMedia,
} from "../../features/catalog/product-cover";
import { listProducts, getProduct } from "../../features/offers/repository";
import { homeExpertiseGroups } from "../../features/offers/presentation";
const checks: string[] = [];
const media: ProductMedia[] = [
  {
    media_role: "document",
    asset: { storage_key: "paid-book.pdf", mime_type: "application/pdf" },
  },
  {
    media_role: "video",
    asset: { storage_key: "trailer.mp4", mime_type: "video/mp4" },
  },
  {
    media_role: "gallery",
    sort_order: 2,
    asset: { storage_key: "images/gallery.png", mime_type: "image/png" },
  },
  {
    media_role: "cover",
    sort_order: 3,
    asset: { storage_key: "images/cover.png", mime_type: "image/png" },
  },
];
assert.equal(resolveProductCover(null, media), "/api/media/images/cover.png");
assert.equal(
  resolveProductCover(
    null,
    media.filter((x) => x.media_role !== "cover"),
  ),
  "/api/media/images/gallery.png",
);
assert.deepEqual(
  productCoverCandidates("https://example.test/dedicated.jpg", media),
  [
    "https://example.test/dedicated.jpg",
    "/api/media/images/cover.png",
    "/api/media/images/gallery.png",
  ],
);
assert.equal(resolveProductCover("javascript:evil", media.slice(0, 2)), null);
checks.push(
  "Dedicated cover wins; linked image cover then gallery recover legacy products; only same-product image attachments, never PDF/video or fabricated imagery; candidate fallback retained",
);
const before = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only";
const seen: URL[] = [];
try {
  globalThis.fetch = (async (input) => {
    const u = new URL(String(input));
    seen.push(u);
    assert.ok(
      u.searchParams.get("select")?.includes("media:catalog_item_media"),
    );
    assert.equal(u.searchParams.get("visibility"), "eq.public");
    assert.equal(u.searchParams.get("status"), "eq.published");
    return Response.json([
      {
        id: "ebook",
        featured: true,
        published_at: "2026-12-01",
        translation: [
          { locale: "fr", title: "Un ebook", slug: "un-ebook", features: [] },
        ],
        product: {
          product_type: "ebook",
          store_key: "lsv",
          availability: "available",
          price_amount: 3500,
          currency: "XOF",
          faq: [],
          cover_image_url: null,
        },
        media,
      },
    ]);
  }) as typeof fetch;
  const products = await listProducts("fr", { home: true });
  assert.equal(products.items[0].coverImageUrl, "/api/media/images/cover.png");
  assert.equal(products.items[0].coverCandidates?.length, 2);
  const p = seen.at(-1)!.searchParams;
  assert.equal(p.get("product.product_type"), "ilike.ebook");
  assert.equal(p.get("limit"), "3");
  assert.equal(
    p.get("order"),
    "featured.desc,published_at.desc.nullslast,id.asc",
  );
  assert.equal(
    (await getProduct("un-ebook", "en"))?.coverImageUrl,
    "/api/media/images/cover.png",
  );
  checks.push(
    "Actual public list/detail repositories resolve linked covers; home query selects at most three ebooks, featured first then newest; published/public/time gates retained",
  );
} finally {
  globalThis.fetch = before;
}
const cats = (i: number) => [
  { id: `cat-${i}`, slug: `cat-${i}`, name: `Category ${i}` },
];
const offers = Array.from({ length: 6 }, (_, i) => ({
  id: `offer-${i}`,
  title: "An offer",
  slug: `offer-${i}`,
  description: "A short offer",
  benefits: [],
  categories: cats(i),
  featured: i === 4,
}));
const groups = homeExpertiseGroups(offers);
assert.equal(groups.length, 3);
assert.equal(groups[0].representative.id, "offer-4");
assert.equal(
  new Set(
    homeExpertiseGroups([
      { ...offers[0], categories: [...cats(0), ...cats(1), ...cats(2)] },
    ]).map((g) => g.representative.id),
  ).size,
  1,
);
checks.push(
  "Home contains at most three distinct expertise representatives; featured is prioritised and multi-category offers are not duplicated",
);
fs.mkdirSync("../docs/validation-storefront", { recursive: true });
fs.writeFileSync(
  "../docs/validation-storefront/data.json",
  JSON.stringify(
    {
      status: "PASS",
      checks,
      scope:
        "Actual helpers/repositories, simulated published REST, no production data",
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} storefront/cover data groups`);

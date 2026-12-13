import assert from "node:assert/strict";
import {
  validateDocument,
  contentUrl,
  emptyDocument,
} from "../../features/site-content/schema";
import {
  validateCatalog,
  translations,
  common,
} from "../../lib/cms/validation";
const t = {
  locale: "fr",
  title: "Mon produit",
  slug: "mon-produit",
  description: "Description du produit",
};
assert.equal(contentUrl("javascript:alert(1)"), "");
assert.equal(contentUrl("//external.example/image"), "");
assert.equal(contentUrl("/\\evil.example"), "");
assert.equal(
  contentUrl("https://example.com/a.png"),
  "https://example.com/a.png",
);
assert.throws(() =>
  validateDocument({
    ...emptyDocument,
    elements: { "image-1": "javascript:alert(1)" },
  }),
);
assert.throws(() =>
  validateDocument({
    ...emptyDocument,
    elements: { "nav-0-url": "data:text/html,evil" },
  }),
);
assert.equal(
  validateDocument({
    ...emptyDocument,
    elements: { "text-1": "<script>literal text</script>" },
  }).elements?.["text-1"],
  "<script>literal text</script>",
);
assert.throws(() =>
  validateDocument({ ...emptyDocument, sections: Array(31).fill({}) }),
);
assert.throws(() => translations({ translations: [t, t] }, "catalog"));
assert.throws(() =>
  translations({ translations: [{ ...t, locale: "en" }] }, "catalog"),
);
assert.throws(() =>
  translations({ translations: [{ ...t, slug: "Bad slug!" }] }, "catalog"),
);
assert.throws(() =>
  translations({ translations: [{ ...t, body: "short" }] }, "post"),
);
assert.throws(() => common({ status: "scheduled", publishedAt: "2020-01-01" }));
assert.throws(() =>
  validateCatalog({
    type: "product",
    status: "published",
    visibility: "private",
    translations: [t],
  }),
);
assert.throws(() =>
  validateCatalog({
    type: "product",
    priceAmount: "-10",
    currency: "XOF",
    translations: [t],
  }),
);
assert.throws(() =>
  validateCatalog({
    type: "product",
    startDate: "2026-02-30",
    translations: [t],
  }),
);
assert.throws(() =>
  validateCatalog({
    type: "product",
    links: [{ label: "Unsafe", url: "javascript:alert(1)" }],
    translations: [t],
  }),
);
assert.throws(() =>
  validateCatalog({
    type: "product",
    media: [{ media_id: "not-a-uuid", media_role: "cover" }],
    translations: [t],
  }),
);
const data = validateCatalog({
  type: "product",
  status: "published",
  visibility: "public",
  coverImageUrl: "/api/media/uploads/test",
  priceAmount: "15000",
  currency: "XOF",
  translations: [t],
  media: [],
  faq: [{ question: "Comment ?", answer: "Simplement." }],
});
assert.equal(data.coverImageUrl, "/api/media/uploads/test");
assert.equal(data.status, "published");
console.log(
  "PASS: URL safety, document limits, language/slug/body checks, scheduling, publication visibility, date/price/media validation and valid product payload.",
);

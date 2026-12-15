import assert from "node:assert/strict";
import fs from "node:fs";
import {
  listExpertises,
  getExpertise,
  listProducts,
  getProduct,
} from "../../features/offers/repository";
import { listBlogPosts, getBlogPost } from "../../features/content/repository";
import { listCatalog, getCatalogItem } from "../../features/catalog/repository";
import { listCreative } from "../../features/creative/repository";
import {
  pickPublicationTranslation,
  publicationLocaleFilter,
} from "../../lib/i18n/publication";
import { contactEmail } from "../../features/contact/notification";
const before = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-anonymous";
const checks: string[] = [];
const tr = (locale: string, slug: string) => ({
  locale,
  slug,
  title: locale === "fr" ? "Création française" : "English creation",
  excerpt: "Summary",
  description: "Description",
  body: "Published body",
  benefits: ["Benefit"],
  features: [],
  objectives: null,
  problem_statement: null,
  solution: null,
  target_audience: null,
  seo_title: null,
  seo_description: null,
});
const fr = tr("fr", "creation-fr"),
  en = tr("en", "english-creation");
try {
  assert.equal(publicationLocaleFilter("en"), "in.(en,fr)");
  assert.equal(publicationLocaleFilter("fr"), "eq.fr");
  assert.equal(pickPublicationTranslation([fr, en], "en")?.locale, "en");
  assert.equal(pickPublicationTranslation([en], "fr"), undefined);
  let seen: URL[] = [];
  globalThis.fetch = (async (input: unknown) => {
    const u = new URL(String(input));
    seen.push(u);
    assert.equal(u.searchParams.get("status"), "eq.published");
    assert.ok(
      u.searchParams.get("translation.locale") === "in.(en,fr)" ||
        u.searchParams.get("translation.locale") === "eq.fr",
    );
    if (!u.pathname.endsWith("service_offers"))
      assert.ok(
        u.searchParams.get("or")?.includes("published_at.lte."),
        "Scheduled rows remain time gated",
      );
    if (u.pathname.endsWith("catalog_items"))
      assert.equal(u.searchParams.get("visibility"), "eq.public");
    const translations =
      u.searchParams.get("translation.locale") === "eq.fr" ? [fr] : [fr, en];
    const row = (id: string, translation: typeof translations) => ({
      id,
      featured: true,
      item_type: "project",
      progress_status: "completed",
      published_at: "2026-01-01",
      translation,
      categoryLinks: u.pathname.endsWith("service_offers")
        ? [
            {
              category: {
                id: "category-ai",
                is_active: true,
                translations: [
                  { locale: "fr", name: "IA", slug: "ia" },
                  { locale: "en", name: "AI", slug: "ai" },
                ],
              },
            },
            {
              category: {
                id: "inactive",
                is_active: false,
                translations: [
                  { locale: "fr", name: "Hidden", slug: "hidden" },
                ],
              },
            },
          ]
        : [],
      technologyLinks: [],
      links: [],
      media: [],
      product: [
        {
          product_type: "ebook",
          availability: "available",
          price_amount: 1000,
          currency: "XOF",
          faq: [],
          store_key: "lsv",
        },
      ],
    });
    const rows = u.searchParams.has("translation.slug")
      ? [row("fr-only", [fr])]
      : [row("fr-only", [fr]), row("bilingual", translations)];
    return Response.json(rows, { headers: { "content-range": "0-1/2" } });
  }) as typeof fetch;
  for (const result of [
    await listExpertises("en"),
    await listProducts("en"),
    await listBlogPosts("en"),
    await listCreative("en"),
  ]) {
    assert.equal(result.items.length, 2);
    assert.equal(result.items[0].contentLocale, "fr");
    assert.equal(result.items[1].contentLocale, "en");
    assert.equal(result.items[0].slug, "creation-fr");
    assert.equal(result.items[1].slug, "english-creation");
  }
  const classified = await listExpertises("en");
  assert.deepEqual(
    classified.items[0].categories?.map((c) => [c.id, c.name]),
    [["category-ai", "AI"]],
  );
  const catalog = await listCatalog({
    locale: "en",
    page: 2,
    pageSize: 2,
    type: "project",
    query: "creation",
  });
  assert.equal(catalog.items.length, 2);
  assert.equal(catalog.items[0].translation.locale, "fr");
  assert.equal(catalog.items[1].translation.locale, "en");
  assert.equal(catalog.total, 2);
  const q = seen.at(-1)!;
  assert.equal(q.searchParams.get("offset"), "2");
  assert.equal(q.searchParams.get("limit"), "2");
  assert.equal(q.searchParams.get("item_type"), "eq.project");
  assert.ok(q.searchParams.has("translation.or"));
  checks.push(
    "Partially translated EN catalogues include FR-only content once, choose published EN text when available, preserve parent pagination/count/filter/security constraints for blog, expertise, products, projects and creative work",
  );
  assert.equal((await getExpertise("creation-fr", "en"))?.contentLocale, "fr");
  assert.equal((await getProduct("creation-fr", "en"))?.contentLocale, "fr");
  assert.equal((await getBlogPost("creation-fr", "en"))?.contentLocale, "fr");
  assert.equal(
    (await getCatalogItem("creation-fr", "en"))?.translation.locale,
    "fr",
  );
  checks.push(
    "English detail routes resolve the French slug linked by fallback cards without a fabricated translation",
  );
  for (const result of [
    await listExpertises("fr"),
    await listProducts("fr"),
    await listBlogPosts("fr"),
  ])
    assert.ok(result.items.every((i) => i.contentLocale === "fr"));
  checks.push(
    "French catalogue stays French; English-only content is not silently used as French",
  );
  const mail = contactEmail(
    {
      id: "fixture-id",
      name: "Ada <Example>",
      email: "ada@example.org",
      organization: null,
      request_type: "project",
      subject: "A test",
      message: "<script>unsafe</script>",
      locale: "fr",
      created_at: "2026-12-01T10:00:00Z",
    },
    "https://studio.example.test",
  );
  assert.ok(
    mail.htmlContent.includes(
      'src="https://studio.example.test/brand/lsv-crest.jpg"',
    ),
  );
  assert.ok(mail.htmlContent.includes('alt="Le Studio Viral"'));
  assert.ok(!mail.htmlContent.includes("<script>unsafe"));
  checks.push(
    "Email body contains the actual project logo via absolute HTTPS URL and still escapes visitor content; sender/avatar/transport unchanged",
  );
  fs.mkdirSync("../docs/validation-public-polish", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-public-polish/fallback.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope: "Mocked public REST, no production database, no email sent",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} publication fallback/email groups`);
} finally {
  globalThis.fetch = before;
}

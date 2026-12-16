import assert from "node:assert/strict";
import fs from "node:fs";
import { localizedPath, switchLocalePath, translator } from "../../lib/i18n";
import { resolveLocaleAlternate } from "../../lib/i18n/resolve-alternate";
import { listExpertises, getExpertise } from "../../features/offers/repository";
import { documentDefaults } from "../../features/site-content/defaults";
const checks: string[] = [];
assert.equal(
  localizedPath("/produits?boutique=lsv#selection", "en"),
  "/en/products?boutique=lsv#selection",
);
assert.equal(localizedPath("/en#about", "en"), "/en/about");
assert.equal(
  localizedPath("/api/media/uploads/file", "en"),
  "/api/media/uploads/file",
);
assert.equal(
  localizedPath("https://example.org/path", "en"),
  "https://example.org/path",
);
assert.equal(localizedPath("/contact", "en"), "/en/contact");
assert.equal(
  switchLocalePath("/en/projects/an-english-slug", "fr"),
  "/projets",
);
assert.equal(translator("en")("Notre mission"), "Our mission");
const enDefaults = documentDefaults("home", "en"),
  frDefaults = documentDefaults("home", "fr");
assert.equal(enDefaults.sections.length, frDefaults.sections.length);
assert.equal(enDefaults.sections[1].imageUrl, frDefaults.sections[1].imageUrl);
assert.equal(enDefaults.sections[1].linkUrl, "/en/about");
assert.ok(!JSON.stringify(enDefaults).includes("Derrière Le Studio"));
checks.push(
  "Known routes localize with query/hash intact; APIs/external URLs untouched; default home sections/portrait retained with English text",
);
const oldFetch = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fictional-anonymous-key";
try {
  let noTranslation = false;
  globalThis.fetch = (async (input: unknown) => {
    const u = new URL(String(input));
    assert.ok(["eq.en", "eq.fr"].includes(u.searchParams.get("locale") || ""));
    assert.equal(u.searchParams.get("post_id"), "eq.fixture-article-id");
    return Response.json(
      noTranslation
        ? u.searchParams.get("locale") === "eq.fr"
          ? [{ slug: "original-fr-slug" }]
          : []
        : [{ slug: "different-english-slug" }],
    );
  }) as typeof fetch;
  assert.deepEqual(
    await resolveLocaleAlternate("blog", "fixture-article-id", "fr"),
    { href: "/en/blog/different-english-slug", available: true },
  );
  noTranslation = true;
  assert.deepEqual(
    await resolveLocaleAlternate("blog", "fixture-article-id", "fr"),
    { href: "/en/blog/original-fr-slug", available: false },
  );
  checks.push(
    "Language switch resolves the corresponding editorial slug by public content ID; missing English translations retain the French publication in the English layout, not a broken URL",
  );
  let legacy = false,
    calls = 0;
  globalThis.fetch = (async (input: unknown) => {
    calls++;
    const u = new URL(String(input)),
      select = u.searchParams.get("select") || "";
    if (legacy && select.includes("illustration:"))
      return Response.json(
        { message: "migration not installed" },
        { status: 400 },
      );
    return Response.json([
      {
        id: "service-fixture",
        featured: true,
        illustration: legacy
          ? null
          : {
              storage_key: "uploads/chosen-image",
              alt_text: { fr: "Image choisie", en: "Chosen image" },
            },
        translation: [
          {
            locale: "en",
            title: "Published English service",
            slug: "english-service",
            description: "English copy",
            benefits: [],
          },
        ],
      },
    ]);
  }) as typeof fetch;
  assert.equal(
    (await listExpertises("en")).items[0].illustrationUrl,
    "/api/media/uploads/chosen-image",
  );
  assert.equal(
    (await getExpertise("english-service", "en"))?.illustrationAlt,
    "Chosen image",
  );
  legacy = true;
  calls = 0;
  const fallback = await listExpertises("en");
  assert.equal(fallback.items[0].title, "Published English service");
  assert.equal(fallback.items[0].illustrationUrl, null);
  assert.equal(calls, 4);
  checks.push(
    "Services expose chosen localized illustrations in list/detail; pre-migration schema keeps catalogue visible without inventing an image",
  );
} finally {
  globalThis.fetch = oldFetch;
}
fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
fs.writeFileSync(
  "../docs/validation-i18n-services/service-locale.json",
  JSON.stringify({ status: "PASS", checks }, null, 2),
);
console.log(
  `PASS: ${checks.length} route, editorial locale and service illustration groups`,
);

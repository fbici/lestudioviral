import assert from "node:assert/strict";
import fs from "node:fs";
import { structureEditorial } from "../../features/catalog/editorial";
import {
  isProjectDevelopment,
  projectAccessPath,
} from "../../features/catalog/project-publication";
import { validateCatalog } from "../../lib/cms/validation";
import { getCatalogItem } from "../../features/catalog/repository";
const checks: string[] = [];
const plain =
  "Introduction inchangée.\n\nLes domaines :\n\nRédaction.\n\nImages.\n\nVidéo.\n\nUne dernière phrase explicative suffisamment longue pour ne pas être considérée comme une entrée de cette liste.";
const formatted = structureEditorial(plain);
assert.equal(formatted.match(/^- /gm)?.length, 3);
assert.ok(formatted.includes("Introduction inchangée."));
assert.ok(formatted.endsWith(plain.split("\n\n").at(-1)!));
for (const text of [
  "Un texte.\n\nUn autre texte.",
  "## Titre\n\n- Un\n- Deux",
  "<script>alert(1)</script>",
  "**Important**\n\n[Unsafe](javascript:alert)",
])
  assert.equal(structureEditorial(text), text);
checks.push(
  "Plain enumerations after a colon become semantic lists without rewriting words; prose without a cue and explicit Markdown remain intact",
);
for (const progress_status of ["planned", "in_progress", "paused"] as const)
  assert.equal(isProjectDevelopment({ progress_status }), true);
for (const progress_status of ["completed", "unspecified"] as const)
  assert.equal(isProjectDevelopment({ progress_status }), false);
assert.equal(
  projectAccessPath("un projet", "en"),
  "/en/projects/un%20projet/access",
);
const body = {
  type: "project",
  status: "published",
  visibility: "public",
  progressStatus: "in_progress",
  translations: [
    {
      locale: "fr",
      title: "Projet",
      slug: "projet",
      description: "Présentation",
    },
  ],
  links: [{ label: "Voir le projet", url: "https://project.example.test" }],
  media: [
    { media_id: "10000000-0000-4000-8000-000000000003", media_role: "cover" },
    { media_id: "10000000-0000-4000-8000-000000000004", media_role: "gallery" },
  ],
};
const valid = validateCatalog(body);
assert.equal(valid.progressStatus, "in_progress");
assert.equal((valid.links as unknown[]).length, 1);
assert.equal((valid.media as unknown[]).length, 2);
for (const links of [
  [{ label: "Titre", url: "" }],
  [{ label: "", url: "https://example.test" }],
  [{ label: "X", url: "javascript:alert(1)" }],
  [null],
])
  assert.throws(() => validateCatalog({ ...body, links }));
assert.equal(
  (validateCatalog({ ...body, links: [] }).links as unknown[]).length,
  0,
);
checks.push(
  "Project communication states explicit, old unspecified/completed projects keep their presentation; real validator preserves cover/gallery/link and rejects incomplete or unsafe links",
);
const old = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only";
try {
  globalThis.fetch = (async (input) => {
    const p = new URL(String(input)).searchParams;
    assert.equal(p.get("item_type"), "in.(project,experiment)");
    assert.equal(p.get("status"), "eq.published");
    assert.equal(p.get("visibility"), "eq.public");
    assert.ok(p.get("or")?.includes("published_at.lte."));
    return Response.json([
      {
        id: "fixture",
        item_type: "project",
        progress_status: "in_progress",
        translation: [
          { locale: "fr", title: "Projet", slug: "projet", features: [] },
        ],
        links: [
          {
            id: "bad",
            label: "Bad",
            url: "javascript:alert(1)",
            is_public: true,
            sort_order: 0,
          },
          {
            id: "private",
            label: "Private",
            url: "https://private.example.test",
            is_public: false,
            sort_order: 1,
          },
          {
            id: "safe",
            label: "Public",
            url: "https://project.example.test",
            is_public: true,
            sort_order: 2,
          },
        ],
        media: [
          {
            media_role: "gallery",
            sort_order: 2,
            asset: { storage_key: "gallery2.jpg", mime_type: "image/jpeg" },
          },
          {
            media_role: "cover",
            sort_order: 5,
            asset: { storage_key: "cover.jpg", mime_type: "image/jpeg" },
          },
          {
            media_role: "gallery",
            sort_order: 1,
            asset: { storage_key: "gallery1.jpg", mime_type: "image/jpeg" },
          },
        ],
      },
    ]);
  }) as typeof fetch;
  for (const locale of ["fr", "en"] as const) {
    const item = await getCatalogItem("projet", locale, true);
    assert.deepEqual(
      item?.links.map((x) => x.id),
      ["safe"],
    );
    assert.deepEqual(
      item?.media.map((x) => x.url),
      [
        "/api/media/cover.jpg",
        "/api/media/gallery1.jpg",
        "/api/media/gallery2.jpg",
      ],
    );
  }
  checks.push(
    "Actual project-only repository preserves publication/date/locale gates, cover-first gallery order and rejects private/unsafe external links",
  );
} finally {
  globalThis.fetch = old;
}
fs.mkdirSync("../docs/validation-project-communication", { recursive: true });
fs.writeFileSync(
  "../docs/validation-project-communication/data.json",
  JSON.stringify(
    {
      status: "PASS",
      checks,
      scope:
        "Actual helpers/validator/repository, mocked REST, no production data",
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} project/editorial data groups`);

import assert from "node:assert/strict";
import fs from "node:fs";
import { handleBlogCover } from "../../features/content/cover";
import { listBlogPosts, getBlogPost } from "../../features/content/repository";
const id = "8f43c3d7-5a52-4d9c-9c33-98b0e460731a",
  assetId = "a2e446ea-c75c-49fa-867b-12c31cfcc892";
const checks: string[] = [],
  calls: { url: URL; key: string | null }[] = [];
let storedKey = "";
const env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://db.example.test",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-not-a-credential",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-not-a-credential",
  MEDIA: {
    get: async (key: string) => {
      storedKey = key;
      return { body: new Blob(["fixture-image-bytes"]).stream() };
    },
  },
};
function mock({
  visible = true,
  cover = true,
  asset = true,
  mime = "image/jpeg",
  key = "uploads/test-cover",
  outage = false,
} = {}) {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    const u = new URL(String(url));
    calls.push({ url: u, key: new Headers(init?.headers).get("apikey") });
    if (outage) return new Response(null, { status: 503 });
    if (u.pathname.endsWith("blog_posts"))
      return Response.json(
        visible ? [{ id, cover_media_id: cover ? assetId : null }] : [],
      );
    return Response.json(
      asset ? [{ id: assetId, storage_key: key, mime_type: mime }] : [],
    );
  }) as typeof fetch;
}
let r = await handleBlogCover(id, env, mock());
assert.equal(r.status, 200);
assert.equal(r.headers.get("content-type"), "image/jpeg");
assert.equal(storedKey, "uploads/test-cover");
assert.equal(calls[0].key, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
assert.equal(calls[1].key, env.SUPABASE_SERVICE_ROLE_KEY);
assert.equal(calls[0].url.searchParams.get("status"), "eq.published");
assert.ok(calls[0].url.searchParams.get("or")?.includes("published_at.lte."));
assert.equal(calls[1].url.searchParams.get("id"), `eq.${assetId}`);
checks.push(
  "Public post gate uses anonymous permissions, published status and elapsed schedule before reading exactly its linked cover with server-only privileges.",
);
for (const options of [
  { visible: false },
  { cover: false },
  { asset: false },
  { mime: "image/svg+xml" },
  { key: "../private" },
  { outage: true },
]) {
  calls.length = 0;
  storedKey = "";
  r = await handleBlogCover(id, env, mock(options));
  assert.equal(r.status, 404);
  assert.equal(storedKey, "");
  if (options.visible === false || options.cover === false || options.outage)
    assert.equal(calls.length, 1);
}
assert.equal((await handleBlogCover("invalid", env, mock())).status, 404);
assert.equal(
  (
    await handleBlogCover(
      id,
      { ...env, NEXT_PUBLIC_SUPABASE_ANON_KEY: undefined },
      mock(),
    )
  ).status,
  503,
);
assert.equal(
  (
    await handleBlogCover(
      id,
      { ...env, MEDIA: { get: async () => null } },
      mock(),
    )
  ).status,
  404,
);
checks.push(
  "Hidden/draft/future posts, no cover, missing media/object, invalid ID/path, non-raster assets and upstream failures do not expose an R2 object.",
);
const oldFetch = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
try {
  globalThis.fetch = (async (url: string | URL | Request) => {
    const q = new URL(String(url)).searchParams;
    assert.ok(q.get("select")?.includes("cover_media_id"));
    assert.ok(q.get("select")?.includes("!blog_posts_cover_media_id_fkey"));
    return Response.json([
      {
        id,
        cover_media_id: assetId,
        cover: null,
        featured: true,
        published_at: "2026-01-01T10:00:00Z",
        translation: [
          {
            locale: "fr",
            title: "La couverture choisie",
            slug: "la-couverture",
            excerpt: "Un article de test",
            body: "Texte de test",
            seo_title: null,
            seo_description: null,
          },
        ],
        categoryLinks: [],
      },
    ]);
  }) as typeof fetch;
  const home = await listBlogPosts("fr", undefined, undefined, 3),
    journal = await listBlogPosts("fr"),
    detail = await getBlogPost("la-couverture", "fr");
  const expected = `/api/blog/${id}/cover`;
  assert.equal(home.items[0].coverUrl, expected);
  assert.equal(journal.items[0].coverUrl, expected);
  assert.equal(detail?.coverUrl, expected);
  checks.push(
    "Accueil, journal et détail use the exact same saved cover ID even when the anonymous media metadata join returns null.",
  );
} finally {
  globalThis.fetch = oldFetch;
}
fs.mkdirSync("../docs/validation-contact-covers", { recursive: true });
fs.writeFileSync(
  "../docs/validation-contact-covers/cover-check.json",
  JSON.stringify(
    {
      status: "PASS",
      scope: "Mocked REST/R2, no live database or secrets",
      checks,
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} article cover pipeline/security groups`);

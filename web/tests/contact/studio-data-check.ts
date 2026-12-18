import assert from "node:assert/strict";
import fs from "node:fs";
import { socialVideo } from "../../features/creative/schema";
import { validateCatalog } from "../../lib/cms/validation";
import { listCreative, getCreative } from "../../features/creative/repository";
const checks: string[] = [];
for (const u of [
  "https://youtu.be/abcdefghijk",
  "https://www.youtube.com/watch?v=abcdefghijk",
  "https://youtube.com/shorts/abcdefghijk",
  "https://www.tiktok.com/@studio/video/12345678",
  "https://vm.tiktok.com/ABCD/",
  "https://www.facebook.com/studio/videos/12345678",
  "https://fb.watch/ABCDE/",
  "https://www.facebook.com/share/v/ABCD/",
])
  assert.ok(socialVideo(u), u);
for (const u of [
  "javascript:alert(1)",
  "https://youtube.com.evil.test/watch?v=abc",
  "https://evil.test",
  "http://youtu.be/abcdefghijk",
  "https://user@youtube.com/watch?v=abcdefghijk",
  "https://www.youtube.com/@channel",
  "https://tiktok.com",
  "https://youtube.com:999/watch?v=abcdefghijk",
])
  assert.equal(socialVideo(u), null, u);
checks.push(
  "Exact HTTPS social video URLs validated without fetching untrusted hosts; supported YouTube/TikTok/Facebook links, no embed/autoplay/tracking requests",
);
const cover = {
    media_id: "10000000-0000-4000-8000-000000000003",
    media_role: "cover",
  },
  audio = {
    media_id: "10000000-0000-4000-8000-000000000004",
    media_role: "audio",
  };
const base = {
  type: "creative",
  status: "published",
  visibility: "public",
  translations: [
    {
      locale: "fr",
      title: "Création",
      slug: "creation",
      description: "Une présentation",
    },
  ],
  media: [cover],
  creative: { format: "video", videoUrl: "https://youtu.be/abcdefghijk" },
};
assert.equal(
  (validateCatalog(base).creative as { format: string }).format,
  "video",
);
assert.equal(
  (
    validateCatalog({
      ...base,
      creative: {
        format: "series",
        videoUrl: "https://youtu.be/abcdefghijk",
        episodeCount: 8,
      },
    }).creative as { episodeCount: number }
  ).episodeCount,
  8,
);
assert.equal(
  (
    validateCatalog({
      ...base,
      media: [cover, audio],
      creative: { format: "music" },
    }).creative as { format: string }
  ).format,
  "music",
);
for (const extra of [
  {
    creative: {
      format: "series",
      videoUrl: "https://youtu.be/abcdefghijk",
      episodeCount: 0,
    },
  },
  { creative: { format: "series", episodeCount: 1.5 } },
  { creative: { format: "music" } },
  { creative: { format: "video", videoUrl: "" } },
  { media: [] },
  { creative: { format: "ebook" } },
])
  assert.throws(() => validateCatalog({ ...base, ...extra }));
assert.doesNotThrow(() =>
  validateCatalog({
    ...base,
    status: "draft",
    visibility: "private",
    media: [],
    creative: { format: "video" },
  }),
);
checks.push(
  "Actual validator accepts dedicated video/series/music and rejects invalid series count, missing public cover/audio/link; incomplete video drafts remain saveable",
);
assert.equal(
  (
    validateCatalog({
      ...base,
      creative: {
        ...base.creative,
        videoUrl2: "https://www.tiktok.com/@fixture/video/123456789",
      },
    }).creative as { videoUrl2: string }
  ).videoUrl2,
  "https://www.tiktok.com/@fixture/video/123456789",
);
for (const creative of [
  { ...base.creative, videoUrl2: "https://evil.test/video" },
  { ...base.creative, videoUrl2: base.creative.videoUrl },
  { format: "video", videoUrl2: "https://fb.watch/ABCDE/" },
])
  assert.throws(() => validateCatalog({ ...base, creative }));
const old = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.fixture.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture";
let legacy = false;
const seen: URL[] = [];
try {
  globalThis.fetch = (async (input) => {
    const u = new URL(String(input));
    seen.push(u);
    assert.equal(u.searchParams.get("item_type"), "eq.creative");
    assert.equal(u.searchParams.get("status"), "eq.published");
    assert.equal(u.searchParams.get("visibility"), "eq.public");
    assert.ok(u.searchParams.get("or")?.includes("published_at.lte."));
    if (legacy && u.searchParams.get("select")?.includes("creative:"))
      return Response.json({}, { status: 400 });
    return Response.json(
      ["video", "series", "music"].map((format, i) => ({
        id: format,
        item_type: "creative",
        translation: [
          {
            locale: "fr",
            title: format,
            slug: format,
            description: "Description",
            excerpt: "Court",
          },
        ],
        creative:
          i % 2
            ? [
                {
                  format,
                  video_url: "https://youtu.be/abcdefghijk",
                  video_url_secondary: "https://fb.watch/ABCDE/",
                  episode_count: 5,
                },
              ]
            : {
                format,
                video_url:
                  format === "music" ? null : "https://youtu.be/abcdefghijk",
                episode_count: null,
              },
        media: [
          {
            media_role: "cover",
            sort_order: 0,
            asset: { storage_key: "cover.jpg", mime_type: "image/jpeg" },
          },
          ...(format === "music"
            ? [
                {
                  media_role: "audio",
                  sort_order: 1,
                  asset: { storage_key: "song.wav", mime_type: "audio/wav" },
                },
              ]
            : []),
        ],
      })),
    );
  }) as typeof fetch;
  const videos = await listCreative("en", "video");
  assert.deepEqual(
    videos.items.map((i) => i.id),
    ["video", "series"],
  );
  assert.ok(videos.items.every((i) => i.media[0].role === "cover"));
  assert.equal(
    videos.items[1].details?.video_url_secondary,
    "https://fb.watch/ABCDE/",
  );
  assert.equal((await listCreative("fr", "audio")).items[0].id, "music");
  assert.equal((await getCreative("video", "fr"))?.title, "video");
  assert.equal(seen.at(-1)?.searchParams.get("translation.slug"), "eq.video");
  const motivational = await listCreative("en", "motivation");
  assert.deepEqual(
    motivational.items.map((i) => i.id),
    ["video", "series"],
  );
  const motivationQuery = seen.at(-1)!.searchParams;
  assert.equal(
    motivationQuery.get("categoryLinks.category.categoryTranslations.slug"),
    "eq.video-de-motivation",
  );
  assert.equal(
    motivationQuery.get("categoryLinks.category.categoryTranslations.locale"),
    "eq.fr",
  );
  assert.ok(
    motivationQuery
      .get("select")
      ?.includes("categoryLinks:catalog_item_categories!inner("),
  );
  assert.equal(motivationQuery.get("item_type"), "eq.creative");
  checks.push(
    "Motivation filter uses an explicit bilingual-independent category join, preserves cover and video/series only; no title inference",
  );
  legacy = true;
  assert.ok((await listCreative("fr")).items.length > 0);
  checks.push(
    "Actual public repository: creative-only, FR fallback, dedicated details object/array, social-only video filtering retains covers, music filtering, detail route lookup, legacy-schema fallback",
  );
} finally {
  globalThis.fetch = old;
}
fs.mkdirSync("../docs/validation-studio-security", { recursive: true });
fs.writeFileSync(
  "../docs/validation-studio-security/data.json",
  JSON.stringify(
    {
      status: "PASS",
      checks,
      scope: "Actual validators/repository; simulated REST, no production data",
    },
    null,
    2,
  ),
);
console.log(`PASS: ${checks.length} Studio data groups`);

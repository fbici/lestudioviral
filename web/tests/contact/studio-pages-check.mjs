import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
const s = await createServer({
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
const old = globalThis.fetch,
  queries = [],
  checks = [];
let found = true;
function elements(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => elements(n, out));
  else if (node?.props) {
    out.push(node);
    elements(node.props.children, out);
  }
  return out;
}
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.fixture.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture";
try {
  globalThis.fetch = async (input) => {
    const u = new URL(String(input));
    queries.push(u);
    if (!u.pathname.endsWith("catalog_items")) return Response.json([]);
    assert.equal(u.searchParams.get("item_type"), "eq.creative");
    return Response.json(
      found
        ? ["video", "series", "music"].map((format) => ({
            id: format,
            item_type: "creative",
            translation: [
              {
                locale: "fr",
                slug: format,
                title: format,
                description: "Description",
                excerpt: "Court",
              },
            ],
            creative: {
              format,
              video_url:
                format === "music" ? null : "https://youtu.be/abcdefghijk",
              episode_count: format === "series" ? 8 : null,
            },
            media: [
              {
                media_role: "cover",
                asset: { storage_key: "cover.jpg", mime_type: "image/jpeg" },
              },
              ...(format === "music"
                ? [
                    {
                      media_role: "audio",
                      asset: {
                        storage_key: "song.wav",
                        mime_type: "audio/wav",
                      },
                    },
                  ]
                : []),
            ],
          }))
        : [],
    );
  };
  const list = (await s.ssrLoadModule("/app/studio/page.tsx")).default;
  for (const locale of ["fr", "en"])
    for (const type of [undefined, "video", "audio"]) {
      const tree = await list({
        locale,
        searchParams: Promise.resolve({ type }),
      });
      const cards = elements(tree).find(
        (e) => e.type?.name === "CreativeCards",
      );
      assert.equal(
        cards.props.items.length,
        type === "video" ? 2 : type === "audio" ? 1 : 3,
      );
      assert.equal(
        elements(tree).filter((e) => e.type?.name === "StudioHero").length,
        1,
      );
    }
  for (const locale of ["fr", "en"]) {
    const route =
      locale === "en"
        ? "/app/en/studio/[slug]/page.tsx"
        : "/app/studio/[slug]/page.tsx";
    const page = (await s.ssrLoadModule(route)).default;
    const tree = await page({ params: Promise.resolve({ slug: "video" }) });
    assert.equal(
      elements(tree).find((e) => e.type?.name === "CreativeCards").props.detail,
      true,
    );
    assert.equal(
      elements(tree).find((e) => e.type?.name === "LocaleAlternate").props.kind,
      "creative",
    );
    found = false;
    await assert.rejects(
      () => page({ params: Promise.resolve({ slug: "missing" }) }),
      /TEST_NOT_FOUND/,
    );
    found = true;
  }
  checks.push(
    "Actual FR/EN Studio lists pass the right video/series/music cards and hero; actual detail routes use creative-only repository and alternate slugs; missing creations call notFound instead of ProjectCase",
  );
  fs.mkdirSync("../docs/validation-studio-security", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-studio-security/pages.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope:
          "Actual async public pages with simulated published REST, no production data",
      },
      null,
      2,
    ),
  );
  console.log("PASS: real Studio list/filter/detail pages FR/EN");
} finally {
  globalThis.fetch = old;
  await s.close();
}

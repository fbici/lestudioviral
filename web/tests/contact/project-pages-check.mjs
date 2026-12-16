import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
const server = await createServer({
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
  checks = [];
let progress = "in_progress",
  found = true,
  type = "project",
  links = true;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-only";
try {
  globalThis.fetch = async (input) => {
    const u = new URL(String(input));
    if (!u.pathname.endsWith("catalog_items")) return Response.json([]);
    const p = u.searchParams;
    if (p.has("translation.slug"))
      assert.equal(p.get("item_type"), "in.(project,experiment)");
    assert.equal(p.get("status"), "eq.published");
    assert.equal(p.get("visibility"), "eq.public");
    return Response.json(
      found
        ? [
            {
              id: "fixture-project",
              item_type: type,
              progress_status: progress,
              translation: [
                {
                  locale: "fr",
                  title: "Projet",
                  slug: "projet",
                  description: "Présentation complète",
                  features: [],
                },
              ],
              links: links
                ? [
                    {
                      id: "fixture-link",
                      label: "Accès",
                      url: "https://project.example.test",
                      is_public: true,
                      sort_order: 0,
                    },
                  ]
                : [],
              media: [],
            },
          ]
        : [],
    );
  };
  for (const locale of ["fr", "en"]) {
    const prefix = locale === "en" ? "/app/en/projects" : "/app/projets";
    const page = (await server.ssrLoadModule(`${prefix}/[slug]/page.tsx`))
      .default;
    const access = (
      await server.ssrLoadModule(`${prefix}/[slug]/access/page.tsx`)
    ).default;
    const args = { params: Promise.resolve({ slug: "projet" }) };
    let tree = await access(args);
    assert.equal(tree.props.children[1].type.name, "ProjectUnavailable");
    assert.equal(tree.props.children[1].props.development, true);
    assert.equal(tree.props.children[0].props.suffix, "/access");
    const detail = await page(args);
    assert.equal(
      detail.props.children[1].props.item.progress_status,
      "in_progress",
    );
    progress = "completed";
    await assert.rejects(
      () => access(args),
      new RegExp(
        `TEST_REDIRECT:${locale === "en" ? "/en/projects" : "/projets"}/projet`,
      ),
    );
    links = false;
    tree = await access(args);
    assert.equal(tree.props.children[1].props.development, false);
    links = true;
    for (const invisible of ["missing", "product", "creative"]) {
      found = invisible !== "missing";
      type = invisible === "missing" ? "project" : invisible;
      await assert.rejects(() => page(args), /TEST_NOT_FOUND/);
      await assert.rejects(() => access(args), /TEST_NOT_FOUND/);
    }
    found = true;
    type = "project";
    progress = "in_progress";
  }
  checks.push(
    "Actual FR/EN project detail/access async pages: pending projects show waiting, completed access links redirect to their canonical full project page, no-link completed stays explicit; translated access alternate retained; unknown/product/creative slugs use genuine notFound",
  );
  fs.mkdirSync("../docs/validation-project-communication", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-project-communication/pages.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        scope:
          "Actual pages/repositories with simulated REST; no production data",
      },
      null,
      2,
    ),
  );
  console.log("PASS: real FR/EN project and access pages");
} finally {
  globalThis.fetch = old;
  await server.close();
}

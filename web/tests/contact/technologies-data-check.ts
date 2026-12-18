import assert from "node:assert/strict";
import {
  listCatalog,
  listCatalogFacets,
} from "../../features/catalog/repository";
import { validateCatalog } from "../../lib/cms/validation";
const id = "10000000-0000-4000-8000-000000000031";
const input = {
  type: "project",
  status: "draft",
  visibility: "private",
  translations: [{ locale: "fr", title: "Projet test", slug: "projet-test" }],
  technologyIds: [id, id],
};
assert.deepEqual(validateCatalog(input).technologyIds, [id]);
assert.throws(() => validateCatalog({ ...input, technologyIds: ["bad-id"] }));
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.fixture.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture";
const old = globalThis.fetch,
  queries: URL[] = [];
try {
  globalThis.fetch = (async (input) => {
    const u = new URL(String(input));
    queries.push(u);
    if (u.pathname.endsWith("/technologies"))
      return Response.json([
        { id, name: "React 19", slug: "react", icon_key: "react" },
      ]);
    if (u.pathname.endsWith("/category_translations")) return Response.json([]);
    return Response.json(
      [
        {
          id: "project",
          item_type: "project",
          progress_status: "completed",
          translation: [{ locale: "fr", title: "Projet", slug: "projet" }],
          technologyLinks: [
            {
              technology: {
                id,
                name: "React 19",
                slug: "react",
                icon_key: "react",
              },
            },
          ],
        },
      ],
      { headers: { "content-range": "0-0/1" } },
    );
  }) as typeof fetch;
  const result = await listCatalog({
    locale: "fr",
    types: ["project", "experiment"],
    technology: id,
    category: "10000000-0000-4000-8000-000000000032",
  });
  const query = queries[0].searchParams;
  assert.ok(
    query
      .get("select")
      ?.includes("technologyLinks:catalog_item_technologies!inner("),
  );
  assert.ok(
    query
      .get("select")
      ?.includes("categoryLinks:catalog_item_categories!inner("),
  );
  assert.equal(query.get("technologyLinks.technology_id"), `eq.${id}`);
  assert.equal(query.get("item_type"), "in.(project,experiment)");
  assert.equal(query.get("status"), "eq.published");
  assert.equal(query.get("visibility"), "eq.public");
  assert.ok(query.get("or")?.includes("published_at.lte."));
  assert.equal(result.items[0].technologies[0].name, "React 19");
  assert.equal(result.total, 1);
  assert.equal(result.items[0].technologies[0].icon_key, "react");
  assert.equal((await listCatalogFacets("fr")).technologies[0].id, id);
  await listCatalog({ locale: "en", types: ["project", "experiment"] });
  assert.ok(
    !queries
      .at(-1)
      ?.searchParams.get("select")
      ?.includes("catalog_item_technologies!inner("),
  );
  console.log(
    "PASS: technology IDs validation, actual public filtering uses inner joins/counts and publication privacy, facets and displayed names",
  );
} finally {
  globalThis.fetch = old;
}

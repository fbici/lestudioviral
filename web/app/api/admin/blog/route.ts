import {
  adminFetch,
  adminJson,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
} from "../../../../lib/admin-rest";
import {
  common,
  translations,
  ids,
  lines,
} from "../../../../lib/cms/validation";
export async function GET(r: Request) {
  const auth = await authorizeAdmin(r);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const id = new URL(r.url).searchParams.get("id");
  if (id && !validUuid(id))
    return adminJson({ error: "Identifiant invalide." }, 400);
  const q = new URLSearchParams({
    select:
      "*,translations:blog_post_translations(*),cover:media_assets!blog_posts_cover_media_id_fkey(storage_key),categoryLinks:blog_post_category_links(category_id,category:blog_categories(translations:blog_category_translations(locale,name)))",
    order: "updated_at.desc",
    limit: "200",
  });
  if (id) q.set("id", `eq.${id}`);
  const result = await adminFetch(auth, `blog_posts?${q}`);
  return result.ok
    ? adminJson({
        posts: ((await result.json()) as Record<string, unknown>[]).map(
          (item) => ({
            ...item,
            status:
              item.status === "published" &&
              Date.parse(String(item.published_at)) > Date.now()
                ? "scheduled"
                : item.status,
          }),
        ),
      })
    : adminJson(
        { error: "Journal indisponible. Vérifiez la migration CMS." },
        502,
      );
}
async function save(r: Request, patch: boolean) {
  if (!hasSameOrigin(r)) return adminJson({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(r);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const body = await readJsonObject(r);
  if (!body) return adminJson({ error: "Données invalides." }, 400);
  let data: Record<string, unknown>;
  try {
    data = { ...common(body, patch), translations: translations(body, "post") };
    if (body.coverMediaId !== undefined) {
      if (body.coverMediaId && !validUuid(body.coverMediaId))
        throw new Error("Couverture invalide.");
      data.coverMediaId = body.coverMediaId || "";
    }
    if (body.categoryIds !== undefined)
      data.categoryIds = ids(body.categoryIds);
    if (body.categoryNames !== undefined)
      data.categoryNames = lines(body.categoryNames, 20).map((name) => ({
        name,
        slug: name
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      }));
  } catch (e) {
    return adminJson(
      { error: e instanceof Error ? e.message : "Données invalides." },
      400,
    );
  }
  const response = await adminFetch(auth, "rpc/cms_save_post", {
    method: "POST",
    body: JSON.stringify({ p_data: data, p_admin: auth.adminId }),
  });
  return response.ok
    ? adminJson({ ok: true, id: await response.json() }, patch ? 200 : 201)
    : adminJson(
        {
          error:
            "Article non enregistré : vérifiez le slug et la migration. Aucune modification partielle.",
        },
        409,
      );
}
export const POST = (r: Request) => save(r, false);
export const PATCH = (r: Request) => save(r, true);

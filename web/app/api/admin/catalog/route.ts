import {
  adminFetch,
  adminJson,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
} from "../../../../lib/admin-rest";
import { validateCatalog } from "../../../../lib/cms/validation";
export async function GET(request: Request) {
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (id && !validUuid(id))
    return adminJson({ error: "Identifiant invalide." }, 400);
  const query = new URLSearchParams({
    select:
      "*,translations:catalog_item_translations(*),product:product_details(*),creative:creative_details(*),categories:catalog_item_categories(category_id),technologies:catalog_item_technologies(technology:technologies(id,name)),media:catalog_item_media(media_id,media_role,sort_order,caption,asset:media_assets(storage_key,mime_type)),links:catalog_item_links(*)",
    order: "updated_at.desc",
    limit: "200",
  });
  if (id) query.set("id", `eq.${id}`);
  let r = await adminFetch(auth, `catalog_items?${query}`);
  if (!r.ok) {
    const failure = (await r
      .clone()
      .json()
      .catch(() => ({}))) as { code?: string };
    if (["PGRST200", "PGRST205", "42P01"].includes(failure.code || "")) {
      query.set(
        "select",
        query.get("select")!.replace("creative:creative_details(*),", ""),
      );
      r = await adminFetch(auth, `catalog_items?${query}`);
    }
  }

  return r.ok
    ? adminJson({
        items: ((await r.json()) as Record<string, unknown>[]).map((item) => ({
          ...item,
          status:
            item.status === "published" &&
            Date.parse(String(item.published_at)) > Date.now()
              ? "scheduled"
              : item.status,
        })),
      })
    : adminJson({ error: "Impossible de charger le catalogue." }, 502);
}
async function save(request: Request, patch: boolean) {
  if (!hasSameOrigin(request))
    return adminJson({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const body = await readJsonObject(request);
  if (!body) return adminJson({ error: "Données invalides." }, 400);
  let data;
  try {
    data = validateCatalog(body, patch);
  } catch (e) {
    return adminJson(
      { error: e instanceof Error ? e.message : "Données invalides." },
      400,
    );
  }
  // Older deployed RPCs ignore unknown JSON keys. Fail before saving rather than
  // silently discarding a requested second link when migration 007 is missing.
  if ((data.creative as { videoUrl2?: string } | undefined)?.videoUrl2) {
    const capability = await adminFetch(
      auth,
      "creative_details?select=video_url_secondary&limit=0",
    );
    if (!capability.ok) {
      const failure = (await capability.json().catch(() => ({}))) as {
        code?: string;
      };
      return adminJson(
        {
          error: ["42703", "PGRST204", "42P01", "PGRST205"].includes(
            failure.code || "",
          )
            ? "Le second lien nécessite la migration 202612130007_creative_video_alternatives.sql. Aucun changement n’a été appliqué."
            : "Impossible de vérifier les liens vidéo. Aucun changement n’a été appliqué. Réessayez.",
        },
        503,
      );
    }
  }
  const response = await adminFetch(
    auth,
    data.technologyIds !== undefined
      ? "rpc/cms_save_catalog_technologies"
      : "rpc/cms_save_catalog",
    {
      method: "POST",
      body: JSON.stringify({ p_data: data, p_admin: auth.adminId }),
    },
  );
  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as {
      code?: string;
    };
    return adminJson(
      {
        error:
          data.technologyIds !== undefined &&
          ["PGRST202", "42883"].includes(error.code || "")
            ? "La sélection de technologies nécessite la migration 202612130008_catalog_technology_selection.sql. Aucun changement n’a été appliqué."
            : error.code === "23505"
              ? "Ce slug est déjà utilisé."
              : ["PGRST202", "42P01", "42703"].includes(error.code || "") &&
                  body.creative
                ? "Le Studio nécessite la migration 202612130005_creative_publications.sql. Aucun changement n’a été appliqué."
                : "Enregistrement refusé. Aucune modification n’a été appliquée. Vérifiez les relations et la migration CMS.",
      },
      error.code === "23505" ? 409 : 502,
    );
  }
  return adminJson({ ok: true, id: await response.json() }, patch ? 200 : 201);
}
export const POST = (r: Request) => save(r, false);
export const PATCH = (r: Request) => save(r, true);

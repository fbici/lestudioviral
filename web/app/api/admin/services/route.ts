import { isExpertiseIcon } from "../../../../features/offers/icons";
import {
  adminFetch,
  adminJson,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
} from "../../../../lib/admin-rest";
import { common, text, translations } from "../../../../lib/cms/validation";
export async function GET(r: Request) {
  const auth = await authorizeAdmin(r);
  if (!auth)
    return adminJson(
      {
        error: "Session administrateur requise.",
      },
      401,
    );
  const baseSelect = "*,translations:service_offer_translations(*)";
  const imageSelect =
    ",illustration:media_assets!service_offers_illustration_media_id_fkey(storage_key)";
  const categorySelect = ",categoryLinks:service_offer_categories(category_id)";
  const query = (select: string) =>
    adminFetch(
      auth,
      `service_offers?select=${select}&order=sort_order.asc&limit=200`,
    );
  let illustrationsEnabled = true,
    categoriesEnabled = true;
  let result = await query(baseSelect + imageSelect + categorySelect);
  if (!result.ok && [400, 404].includes(result.status)) {
    categoriesEnabled = false;
    result = await query(baseSelect + imageSelect);
  }
  if (!result.ok && [400, 404].includes(result.status)) {
    illustrationsEnabled = false;
    result = await query(baseSelect);
  }
  const categoryResult = await adminFetch(
    auth,
    "categories?select=id,is_active,sort_order,translations:category_translations(locale,name,slug)&order=sort_order.asc&limit=1000",
  );
  const iconResult = await adminFetch(
    auth,
    "service_offers?select=icon_name&limit=0",
  );
  const categories = categoryResult.ok ? await categoryResult.json() : [];
  return result.ok
    ? adminJson({
        items: await result.json(),
        illustrationsEnabled,
        iconsEnabled: iconResult.ok,
        categoriesEnabled: categoriesEnabled && categoryResult.ok,
        categories,
      })
    : adminJson(
        {
          error: "Expertises indisponibles.",
        },
        502,
      );
}
async function save(r: Request, patch: boolean) {
  if (!hasSameOrigin(r))
    return adminJson(
      {
        error: "Requête refusée.",
      },
      403,
    );
  const auth = await authorizeAdmin(r);
  if (!auth)
    return adminJson(
      {
        error: "Session administrateur requise.",
      },
      401,
    );
  const body = await readJsonObject(r);
  if (!body)
    return adminJson(
      {
        error: "Données invalides.",
      },
      400,
    );
  let data: Record<string, unknown>;
  try {
    const sortOrder = Number(body.sortOrder ?? 0);
    if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 10000)
      throw new Error("Ordre invalide.");
    const availability = text(body.availability, 30) || "available";
    if (!["available", "limited", "unavailable"].includes(availability))
      throw new Error("Disponibilité invalide.");
    data = {
      ...common(body, patch),
      translations: translations(body, "service"),
      sortOrder,
      availability,
    };
    if (body.iconName !== undefined) {
      if (!isExpertiseIcon(body.iconName)) throw new Error("Icône invalide.");
      const probe = await adminFetch(
        auth,
        "service_offers?select=icon_name&limit=0",
      );
      if (!probe.ok)
        throw new Error(
          "Appliquez la migration 202612130004_service_icons.sql avant d’enregistrer une icône.",
        );
      data.iconName = body.iconName;
    }
    if (body.categoryIds !== undefined) {
      if (
        !Array.isArray(body.categoryIds) ||
        body.categoryIds.length > 20 ||
        body.categoryIds.some((id) => !validUuid(id))
      )
        throw new Error("Catégories invalides.");
      data.categoryIds = [...new Set(body.categoryIds)];
      // Prevent a legacy RPC from silently ignoring the new field before migration.
      const probe = await adminFetch(
        auth,
        "service_offer_categories?select=service_id&limit=0",
      );
      if (!probe.ok)
        throw new Error(
          "Appliquez la migration des catégories d’expertises avant de les enregistrer.",
        );
    }
    if (body.illustrationMediaId !== undefined) {
      if (body.illustrationMediaId && !validUuid(body.illustrationMediaId))
        throw new Error("Illustration invalide.");
      data.illustrationMediaId = body.illustrationMediaId || "";
    }
    if (data.status === "scheduled")
      throw new Error(
        "Utilisez brouillon, publié ou archivé pour une expertise.",
      );
  } catch (e) {
    return adminJson(
      {
        error: e instanceof Error ? e.message : "Données invalides.",
      },
      400,
    );
  }
  const response = await adminFetch(auth, "rpc/cms_save_service", {
    method: "POST",
    body: JSON.stringify({
      p_data: data,
      p_admin: auth.adminId,
    }),
  });
  return response.ok
    ? adminJson(
        {
          ok: true,
          id: await response.json(),
        },
        patch ? 200 : 201,
      )
    : adminJson(
        {
          error:
            "Expertise non enregistrée : vérifiez le slug et la migration.",
        },
        409,
      );
}
export const POST = (r: Request) => save(r, false);
export const PATCH = (r: Request) => save(r, true);

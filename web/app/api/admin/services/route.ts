import {
  adminFetch,
  adminJson,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
} from "../../../../lib/admin-rest";
import { common, text, translations } from "../../../../lib/cms/validation";
export async function GET(r: Request) {
  const auth = await authorizeAdmin(r);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const result = await adminFetch(
    auth,
    "service_offers?select=*,translations:service_offer_translations(*)&order=sort_order.asc&limit=200",
  );
  return result.ok
    ? adminJson({ items: await result.json() })
    : adminJson({ error: "Expertises indisponibles." }, 502);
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
    if (data.status === "scheduled")
      throw new Error(
        "Utilisez brouillon, publié ou archivé pour une expertise.",
      );
  } catch (e) {
    return adminJson(
      { error: e instanceof Error ? e.message : "Données invalides." },
      400,
    );
  }
  const response = await adminFetch(auth, "rpc/cms_save_service", {
    method: "POST",
    body: JSON.stringify({ p_data: data, p_admin: auth.adminId }),
  });
  return response.ok
    ? adminJson({ ok: true, id: await response.json() }, patch ? 200 : 201)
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

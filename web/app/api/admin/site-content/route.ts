import { documentDefaults } from "../../../../features/site-content/defaults";
import {
  adminFetch,
  adminJson,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
} from "../../../../lib/admin-rest";
import {
  pageRegistry,
  validateDocument,
} from "../../../../features/site-content/schema";
const valid = (key: unknown) => pageRegistry.some((p) => p.key === key);
export async function GET(request: Request) {
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const url = new URL(request.url),
    key = url.searchParams.get("key"),
    locale = url.searchParams.get("locale") || "fr";
  if (!valid(key) || !["fr", "en"].includes(locale))
    return adminJson({ error: "Page ou langue invalide." }, 400);
  const query = new URLSearchParams({
    select: "document,updated_at",
    page_key: `eq.${key}`,
    locale: `eq.${locale}`,
    limit: "1",
  });
  const [draft, published] = await Promise.all([
    adminFetch(auth, `site_page_drafts?${query}`),
    adminFetch(auth, `site_page_publications?${query}`),
  ]);
  if (!draft.ok || !published.ok)
    return adminJson(
      {
        error: "Éditeur indisponible. Vérifiez la migration CMS 202612130001.",
      },
      502,
    );
  return adminJson({
    defaults: documentDefaults(String(key), locale),
    draft: ((await draft.json()) as unknown[])[0] ?? null,
    published: ((await published.json()) as unknown[])[0] ?? null,
  });
}
export async function POST(request: Request) {
  if (!hasSameOrigin(request))
    return adminJson({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const data = await readJsonObject(request);
  if (
    !data ||
    !valid(data.key) ||
    !["fr", "en"].includes(String(data.locale)) ||
    !["draft", "publish", "unpublish"].includes(String(data.action))
  )
    return adminJson({ error: "Données invalides." }, 400);
  try {
    const document = validateDocument(data.document);
    if (JSON.stringify(document).length > 180000)
      return adminJson({ error: "Document trop volumineux." }, 413);
    const response = await adminFetch(auth, "rpc/cms_save_page", {
      method: "POST",
      body: JSON.stringify({
        p_key: data.key,
        p_locale: data.locale,
        p_document: document,
        p_action: data.action,
        p_admin: auth.adminId,
      }),
    });
    return response.ok
      ? adminJson({ ok: true })
      : adminJson(
          {
            error:
              "La page n’a pas pu être enregistrée. Vérifiez la migration et réessayez.",
          },
          502,
        );
  } catch (reason) {
    return adminJson(
      {
        error: reason instanceof Error ? reason.message : "Document invalide.",
      },
      400,
    );
  }
}

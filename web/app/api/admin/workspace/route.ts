import { validTechnologyIcon } from "../../../../features/technologies/icons";
import {
  adminFetch,
  adminJson,
  auditAdminAction,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
} from "../../../../lib/admin-rest";

type Resource = "technologies" | "categories" | "pages" | "testimonials" | "settings" | "audit" | "redirects" | "users";
const resources = new Set<Resource>(["technologies", "categories", "pages", "testimonials", "settings", "audit", "redirects", "users"]);
const tableNames: Record<Resource, string> = {
  technologies: "technologies",
  categories: "categories",
  pages: "pages",
  testimonials: "testimonials",
  settings: "site_settings",
  audit: "audit_logs",
  redirects: "redirects",
  users: "admin_users",
};
const uuidParam = (request: Request) => new URL(request.url).searchParams.get("id");
const text = (value: unknown, min: number, max: number) => typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const statusCodes = new Set([301, 302, 307, 308]);

function getResource(request: Request): Resource | null {
  const value = new URL(request.url).searchParams.get("resource");
  return value && resources.has(value as Resource) ? value as Resource : null;
}

function errorResponse(message: string, status = 400) {
  return adminJson({ error: message }, status);
}

async function audited(context: NonNullable<Awaited<ReturnType<typeof authorizeAdmin>>>, action: string, type: string, id?: string) {
  return await auditAdminAction(context, action, type, id) ? undefined : "La modification est enregistrée, mais son entrée d’audit n’a pas pu être créée.";
}

export async function GET(request: Request) {
  const context = await authorizeAdmin(request);
  if (!context) return errorResponse("Session administrateur requise.", 401);
  const resource = getResource(request);
  if (!resource) return errorResponse("Ressource inconnue.");

  const selects: Record<Resource, string> = {
    technologies: "*",
    categories: "id,parent_id,category_type,icon,sort_order,is_active,translations:category_translations(locale,name,slug,description)",
    pages: "id,internal_name,page_type,status,translations:page_translations(id,locale,title,slug,seo_title,seo_description,sections:page_sections(id,section_type,content_json,sort_order,is_visible))",
    testimonials: "id,author_name,author_role,organization,status,sort_order,translations:testimonial_translations(locale,content)",
    settings: "id,setting_key,setting_value,is_public,updated_at",
    audit: "id,action,entity_type,entity_id,metadata,created_at,admin:admin_users(display_name)",
    redirects: "id,source_path,destination_path,status_code,is_active",
    users: "id,display_name,is_active,last_login_at,created_at",
  };
  const path = `${tableNames[resource]}?select=${encodeURIComponent(selects[resource])}&order=${resource === "technologies" ? "name.asc" : resource === "categories" ? "sort_order.asc" : resource === "audit" ? "created_at.desc" : "id.asc"}&limit=200`;
  const response = await adminFetch(context, path, { cache: "no-store" });
  if (!response.ok) return errorResponse(`Impossible de charger ${resource}.`, 502);
  return adminJson({ items: await response.json() as unknown[] });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return errorResponse("Requête refusée.", 403);
  const context = await authorizeAdmin(request);
  if (!context) return errorResponse("Session administrateur requise.", 401);
  const resource = getResource(request);
  const body = await readJsonObject(request);
  if (!resource || !body) return errorResponse("Données invalides.");

  if (resource === "technologies") return saveTechnology(context, body);

  if (resource === "categories") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const categoryType = body.categoryType === "" || body.categoryType === null ? null : body.categoryType;
    if (!text(name, 2, 120) || !slugPattern.test(slug) || slug.length > 120 || (categoryType !== null && !["project", "product", "creative", "experiment"].includes(String(categoryType)))) return errorResponse("Nom, slug ou type de catégorie invalide.");
    const created = await adminFetch(context, "categories", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ category_type: categoryType, icon: typeof body.icon === "string" ? body.icon.slice(0, 40) : null, sort_order: Number.isInteger(body.sortOrder) ? body.sortOrder : 0, is_active: body.isActive !== false }) });
    if (!created.ok) return errorResponse("La catégorie n’a pas pu être créée.", 502);
    const [category] = await created.json() as { id: string }[];
    const translation = await adminFetch(context, "category_translations", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ category_id: category.id, locale: "fr", name, slug, description: typeof body.description === "string" ? body.description.slice(0, 1500) : null }) });
    if (!translation.ok) {
      await adminFetch(context, `categories?id=eq.${encodeURIComponent(category.id)}`, { method: "DELETE" });
      return errorResponse("La catégorie existe, mais sa traduction française n’a pas été enregistrée. Le slug est peut-être déjà utilisé.", 409);
    }
    return adminJson({ id: category.id, auditWarning: await audited(context, "category.create", "category", category.id) }, 201);
  }

  if (resource === "pages") {
    const internalName = typeof body.internalName === "string" ? body.internalName.trim().toLowerCase() : "";
    const pageType = typeof body.pageType === "string" ? body.pageType.trim().toLowerCase() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    if (!/^[a-z0-9][a-z0-9_-]{1,79}$/.test(internalName) || !/^[a-z0-9_-]{2,40}$/.test(pageType) || !text(title, 2, 180) || !slugPattern.test(slug) || slug.length > 180) return errorResponse("Nom interne, type, titre ou slug invalide.");
    const created = await adminFetch(context, "pages", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ internal_name: internalName, page_type: pageType, status: "draft" }) });
    if (!created.ok) return errorResponse("La page n’a pas pu être créée. Vérifie que le nom interne est unique.", 409);
    const [page] = await created.json() as { id: string }[];
    const translation = await adminFetch(context, "page_translations", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ page_id: page.id, locale: "fr", title, slug, seo_title: typeof body.seoTitle === "string" ? body.seoTitle.slice(0, 180) : null, seo_description: typeof body.seoDescription === "string" ? body.seoDescription.slice(0, 320) : null }) });
    if (!translation.ok) {
      await adminFetch(context, `pages?id=eq.${encodeURIComponent(page.id)}`, { method: "DELETE" });
      return errorResponse("La traduction n’a pas été créée. Vérifie le slug.", 409);
    }
    const [translationRow] = await translation.json() as { id: string }[];
    const section = await adminFetch(context, "page_sections", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ page_translation_id: translationRow.id, section_type: "hero", content_json: { heading: title, body: typeof body.heroBody === "string" ? body.heroBody.slice(0, 5000) : "" }, sort_order: 0, is_visible: true }) });
    if (!section.ok) {
      await adminFetch(context, `pages?id=eq.${encodeURIComponent(page.id)}`, { method: "DELETE" });
      return errorResponse("Le bloc de présentation de la page n’a pas pu être initialisé.", 502);
    }
    return adminJson({ id: page.id, auditWarning: await audited(context, "page.create", "page", page.id) }, 201);
  }

  if (resource === "testimonials") {
    const authorName = typeof body.authorName === "string" ? body.authorName.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!text(authorName, 2, 120) || !text(content, 10, 3000)) return errorResponse("Le nom et le témoignage sont requis.");
    const created = await adminFetch(context, "testimonials", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ author_name: authorName, author_role: typeof body.authorRole === "string" ? body.authorRole.slice(0, 160) : null, organization: typeof body.organization === "string" ? body.organization.slice(0, 160) : null, status: "draft", sort_order: Number.isInteger(body.sortOrder) ? body.sortOrder : 0 }) });
    if (!created.ok) return errorResponse("Le témoignage n’a pas pu être créé.", 502);
    const [testimonial] = await created.json() as { id: string }[];
    const translation = await adminFetch(context, "testimonial_translations", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ testimonial_id: testimonial.id, locale: "fr", content }) });
    if (!translation.ok) {
      await adminFetch(context, `testimonials?id=eq.${encodeURIComponent(testimonial.id)}`, { method: "DELETE" });
      return errorResponse("Le témoignage a été créé sans sa traduction. Réessaie.", 409);
    }
    return adminJson({ id: testimonial.id, auditWarning: await audited(context, "testimonial.create", "testimonial", testimonial.id) }, 201);
  }

  if (resource === "settings") {
    const key = typeof body.key === "string" ? body.key.trim().toLowerCase() : "";
    if (!/^[a-z][a-z0-9_.-]{1,79}$/.test(key) || !Object.prototype.hasOwnProperty.call(body, "value")) return errorResponse("Clé ou valeur de paramètre invalide.");
    const encoded = JSON.stringify(body.value);
    if (encoded.length > 5000) return errorResponse("La valeur dépasse la limite de 5 000 caractères.");
    const response = await adminFetch(context, "site_settings?on_conflict=setting_key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ setting_key: key, setting_value: body.value, is_public: body.isPublic === true }) });
    if (!response.ok) return errorResponse("Le paramètre n’a pas pu être enregistré.", 502);
    return adminJson({ item: (await response.json() as unknown[])[0], auditWarning: await audited(context, "setting.upsert", "site_setting") });
  }

  if (resource === "redirects") {
    const sourcePath = typeof body.sourcePath === "string" ? body.sourcePath.trim() : "";
    const destinationPath = typeof body.destinationPath === "string" ? body.destinationPath.trim() : "";
    const statusCode = Number(body.statusCode ?? 308);
    if (!validPath(sourcePath) || !validPath(destinationPath) || sourcePath === destinationPath || !statusCodes.has(statusCode)) return errorResponse("Chemins ou code HTTP de redirection invalides.");
    const response = await adminFetch(context, "redirects", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ source_path: sourcePath, destination_path: destinationPath, status_code: statusCode, is_active: body.isActive !== false }) });
    if (!response.ok) return errorResponse("La redirection n’a pas pu être créée. Le chemin source doit être unique.", 409);
    const [item] = await response.json() as { id: string }[];
    return adminJson({ id: item.id, auditWarning: await audited(context, "redirect.create", "redirect", item.id) }, 201);
  }

  return errorResponse("Cette ressource est en lecture seule.", 405);
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return errorResponse("Requête refusée.", 403);
  const context = await authorizeAdmin(request);
  if (!context) return errorResponse("Session administrateur requise.", 401);
  const resource = getResource(request);
  const body = await readJsonObject(request);
  if (!resource || !body) return errorResponse("Données invalides.");
  const id = body.id;
  if (!validUuid(id)) return errorResponse("Identifiant invalide.");

  if (resource === "technologies") return saveTechnology(context, body, id);

  if (resource === "categories") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const type = body.categoryType === "" || body.categoryType === null ? null : body.categoryType;
    if (!text(name, 2, 120) || !slugPattern.test(slug) || slug.length > 120 || (type !== null && !["project", "product", "creative", "experiment"].includes(String(type)))) return errorResponse("Nom, slug ou type invalide.");
    const update = await adminFetch(context, `categories?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ category_type: type, icon: typeof body.icon === "string" ? body.icon.slice(0, 40) : null, sort_order: Number.isInteger(body.sortOrder) ? body.sortOrder : 0, is_active: body.isActive !== false }) });
    if (!update.ok) return errorResponse("La catégorie n’a pas pu être mise à jour.", 502);
    if (!(await update.json() as unknown[]).length) return errorResponse("Catégorie introuvable.", 404);
    const path = `category_translations?category_id=eq.${encodeURIComponent(id)}&locale=eq.fr`;
    const translation = await adminFetch(context, `${path}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ name, slug, description: typeof body.description === "string" ? body.description.slice(0, 1500) : null }) });
    if (!translation.ok) return errorResponse("La catégorie a changé, mais sa traduction n’a pas été enregistrée.", 409);
    const rows = await translation.json() as unknown[];
    if (!rows.length) {
      const inserted = await adminFetch(context, "category_translations", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ category_id: id, locale: "fr", name, slug, description: typeof body.description === "string" ? body.description.slice(0, 1500) : null }) });
      if (!inserted.ok) return errorResponse("La catégorie a changé, mais sa traduction n’a pas été créée.", 409);
    }
    return adminJson({ ok: true, auditWarning: await audited(context, "category.update", "category", id) });
  }

  if (resource === "pages") {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const status = body.status === "published" ? "published" : "draft";
    if (!text(title, 2, 180) || !slugPattern.test(slug) || slug.length > 180 || !text(body.heroBody ?? "", 0, 5000)) return errorResponse("Titre, slug ou introduction invalide.");
    const update = await adminFetch(context, `pages?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status }) });
    if (!update.ok || !(await update.json().catch(() => []) as unknown[]).length) return errorResponse("Page introuvable ou non modifiable.", 404);
    const translation = await adminFetch(context, `page_translations?page_id=eq.${encodeURIComponent(id)}&locale=eq.fr&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ title, slug, seo_title: typeof body.seoTitle === "string" ? body.seoTitle.slice(0, 180) : null, seo_description: typeof body.seoDescription === "string" ? body.seoDescription.slice(0, 320) : null }) });
    if (!translation.ok) return errorResponse("La page a changé, mais sa traduction n’a pas été enregistrée.", 409);
    const translationRows = await translation.json() as { id: string }[];
    if (!translationRows.length) return errorResponse("Traduction française introuvable.", 404);
    const sectionQuery = `page_sections?page_translation_id=eq.${encodeURIComponent(translationRows[0].id)}&section_type=eq.hero&select=id&limit=1`;
    const sectionsResponse = await adminFetch(context, sectionQuery);
    if (!sectionsResponse.ok) return errorResponse("Impossible de charger le bloc de présentation.", 502);
    const sections = await sectionsResponse.json() as { id: string }[];
    const sectionBody = JSON.stringify({ content_json: { heading: title, body: String(body.heroBody ?? "").slice(0, 5000) } });
    const sectionResponse = sections[0]
      ? await adminFetch(context, `page_sections?id=eq.${encodeURIComponent(sections[0].id)}`, { method: "PATCH", body: sectionBody })
      : await adminFetch(context, "page_sections", { method: "POST", body: JSON.stringify({ page_translation_id: translationRows[0].id, section_type: "hero", content_json: { heading: title, body: String(body.heroBody ?? "").slice(0, 5000) }, sort_order: 0, is_visible: true }) });
    if (!sectionResponse.ok) return errorResponse("La page a changé, mais le bloc de présentation n’a pas été enregistré.", 409);
    return adminJson({ ok: true, auditWarning: await audited(context, "page.update", "page", id) });
  }

  if (resource === "testimonials") {
    const authorName = typeof body.authorName === "string" ? body.authorName.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const status = ["draft", "published", "archived"].includes(String(body.status)) ? body.status : "draft";
    if (!text(authorName, 2, 120) || !text(content, 10, 3000)) return errorResponse("Nom ou contenu du témoignage invalide.");
    const update = await adminFetch(context, `testimonials?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ author_name: authorName, author_role: typeof body.authorRole === "string" ? body.authorRole.slice(0, 160) : null, organization: typeof body.organization === "string" ? body.organization.slice(0, 160) : null, status, sort_order: Number.isInteger(body.sortOrder) ? body.sortOrder : 0 }) });
    if (!update.ok || !(await update.json().catch(() => []) as unknown[]).length) return errorResponse("Témoignage introuvable ou non modifiable.", 404);
    const translation = await adminFetch(context, `testimonial_translations?testimonial_id=eq.${encodeURIComponent(id)}&locale=eq.fr&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ content }) });
    if (!translation.ok) return errorResponse("Le témoignage a changé, mais son texte n’a pas été mis à jour.", 409);
    if (!(await translation.json() as unknown[]).length) return errorResponse("Traduction française introuvable.", 404);
    return adminJson({ ok: true, auditWarning: await audited(context, "testimonial.update", "testimonial", id) });
  }

  if (resource === "settings") {
    const key = typeof body.key === "string" ? body.key.trim().toLowerCase() : "";
    if (!/^[a-z][a-z0-9_.-]{1,79}$/.test(key) || !Object.prototype.hasOwnProperty.call(body, "value") || JSON.stringify(body.value).length > 5000) return errorResponse("Clé ou valeur de paramètre invalide.");
    const response = await adminFetch(context, `site_settings?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ setting_key: key, setting_value: body.value, is_public: body.isPublic === true }) });
    if (!response.ok) return errorResponse("Le paramètre n’a pas pu être mis à jour.", 502);
    if (!(await response.json() as unknown[]).length) return errorResponse("Paramètre introuvable.", 404);
    return adminJson({ ok: true, auditWarning: await audited(context, "setting.update", "site_setting", id) });
  }

  if (resource === "redirects") {
    const sourcePath = typeof body.sourcePath === "string" ? body.sourcePath.trim() : "";
    const destinationPath = typeof body.destinationPath === "string" ? body.destinationPath.trim() : "";
    const statusCode = Number(body.statusCode ?? 308);
    if (!validPath(sourcePath) || !validPath(destinationPath) || sourcePath === destinationPath || !statusCodes.has(statusCode)) return errorResponse("Chemins ou code HTTP invalides.");
    const response = await adminFetch(context, `redirects?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ source_path: sourcePath, destination_path: destinationPath, status_code: statusCode, is_active: body.isActive === true }) });
    if (!response.ok) return errorResponse("La redirection n’a pas pu être modifiée.", 409);
    if (!(await response.json() as unknown[]).length) return errorResponse("Redirection introuvable.", 404);
    return adminJson({ ok: true, auditWarning: await audited(context, "redirect.update", "redirect", id) });
  }

  if (resource === "users") {
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    if (!text(displayName, 2, 120) || typeof body.isActive !== "boolean") return errorResponse("Nom ou statut de compte invalide.");
    if (id === context.adminId && !body.isActive) return errorResponse("Vous ne pouvez pas désactiver votre propre compte.");
    const response = await adminFetch(context, `admin_users?id=eq.${encodeURIComponent(id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ display_name: displayName, is_active: body.isActive }) });
    if (!response.ok) return errorResponse("Le compte n’a pas pu être mis à jour.", 502);
    if (!(await response.json() as unknown[]).length) return errorResponse("Compte introuvable.", 404);
    return adminJson({ ok: true, auditWarning: await audited(context, "admin_user.update", "admin_user", id) });
  }

  return errorResponse("Cette ressource est en lecture seule.", 405);
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return errorResponse("Requête refusée.", 403);
  const context = await authorizeAdmin(request);
  if (!context) return errorResponse("Session administrateur requise.", 401);
  const resource = getResource(request);
  const id = uuidParam(request);
  if (resource === "technologies") {
    if (!id || !validUuid(id)) return errorResponse("Identifiant invalide.");
    const response = await adminFetch(context, `technologies?id=eq.${encodeURIComponent(id)}&select=id`, {method:"DELETE",headers:{Prefer:"return=representation"}});
    if (!response.ok) {
      const failure = await response.json().catch(()=>({})) as {code?:string};
      return errorResponse(failure.code === "23503" ? "Cette technologie est utilisée par une fiche. Retirez d’abord ses associations avant de la supprimer." : "La technologie n’a pas pu être supprimée.", failure.code === "23503" ? 409 : 502);
    }
    if (!(await response.json() as unknown[]).length) return errorResponse("Technologie introuvable.",404);
    return adminJson({ok:true,auditWarning:await audited(context,"technology.delete","technology",id)});
  }
  if (resource !== "redirects" || !id || !validUuid(id)) return errorResponse("Cette suppression n’est pas autorisée.", 405);
  const response = await adminFetch(context, `redirects?id=eq.${encodeURIComponent(id)}&select=id`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!response.ok) return errorResponse("La redirection n’a pas pu être supprimée.", 502);
  if (!(await response.json() as unknown[]).length) return errorResponse("Redirection introuvable.", 404);
  return adminJson({ ok: true, auditWarning: await audited(context, "redirect.delete", "redirect", id) });
}

function validPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && value.length <= 500 && !/[?#\\\u0000-\u001f]/.test(value);
}

async function saveTechnology(
  context: NonNullable<Awaited<ReturnType<typeof authorizeAdmin>>>,
  body: Record<string, unknown>,
  id?: string,
) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!text(name, 1, 80) || !slugPattern.test(slug) || slug.length > 100)
    return errorResponse("Nom ou slug de technologie invalide.");
  if (body.iconKey !== undefined && body.iconKey !== null && !validTechnologyIcon(body.iconKey))
    return errorResponse("Choisissez une icône dans la bibliothèque.");
  const icon = body.iconKey === undefined ? {} : { icon_key: body.iconKey };
  const response = await adminFetch(
    context,
    id ? `technologies?id=eq.${encodeURIComponent(id)}&select=id` : "technologies",
    {
      method: id ? "PATCH" : "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name, slug, ...icon }),
    },
  );
  if (!response.ok) {
    const failure = (await response.json().catch(() => ({}))) as { code?: string };
    if (["42703", "PGRST204"].includes(failure.code || ""))
      return errorResponse("Les icônes nécessitent la migration 202612130010_technology_icons.sql. Aucun changement n’a été appliqué.", 502);
    return errorResponse(
      failure.code === "23505" ? "Ce nom ou ce slug de technologie est déjà utilisé." : "Enregistrement de la technologie impossible.",
      failure.code === "23505" ? 409 : 502,
    );
  }
  const rows = (await response.json()) as { id: string }[];
  if (!rows[0]) return errorResponse("Technologie introuvable.", 404);
  return adminJson({
    ok: true,
    id: rows[0].id,
    auditWarning: await audited(context, id ? "technology.update" : "technology.create", "technology", rows[0].id),
  }, id ? 200 : 201);
}

import { env } from "../../../../lib/worker-env";
const cookieName = "lsv_admin";
const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
function credentials(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  return { token, url: (env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, ""), anon: env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, service: env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY };
}
async function authorize(request: Request) {
  const config = credentials(request);
  if (!config.token || !config.url || !config.anon || !config.service) return null;
  const userResponse = await fetch(`${config.url}/auth/v1/user`, { headers: { apikey: config.anon, Authorization: `Bearer ${config.token}` } }).catch(() => null);
  if (!userResponse?.ok) return null;
  const user = await userResponse.json() as { id?: string };
  if (!user.id) return null;
  const profileResponse = await fetch(`${config.url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`, { headers: { apikey: config.service, Authorization: `Bearer ${config.service}` } }).catch(() => null);
  if (!profileResponse?.ok || !(await profileResponse.json() as unknown[]).length) return null;
  return { ...config, userId: user.id };
}
async function adminFetch(url: string, service: string, path: string, init?: RequestInit) {
  return fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init?.headers ?? {}) } });
}

export async function GET(request: Request) {
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const params = new URLSearchParams({ select: "id,item_type,status,visibility,featured,updated_at,translations:catalog_item_translations(locale,title,slug,excerpt,description),product:product_details(product_type,availability,price_amount,currency,external_purchase_url,store_key,cover_image_url)", order: "updated_at.desc", limit: "100" });
  const id = new URL(request.url).searchParams.get("id");
  if (id && /^[0-9a-f-]{36}$/i.test(id)) params.set("id", `eq.${id}`);
  const response = await adminFetch(auth.url!, auth.service!, `catalog_items?${params.toString()}`);
  if (!response.ok) return json({ error: "Impossible de charger le catalogue." }, 502);
  return json({ items: await response.json() as unknown[] });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const types = new Set(["project", "product", "creative", "experiment"]);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const slug = typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!body || typeof body.type !== "string" || !types.has(body.type) || title.length < 2 || title.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 180) return json({ error: "Renseigne un type, un titre et un slug valides." }, 400);
  const created = await adminFetch(auth.url!, auth.service!, "catalog_items", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ item_type: body.type, status: "draft", visibility: "private", published_at: null }) }).catch(() => null);
  if (!created?.ok) return json({ error: "La fiche n’a pas pu être créée." }, 502);
  const rows = await created.json() as { id: string }[];
  const item = rows[0];
  const translation = await adminFetch(auth.url!, auth.service!, "catalog_item_translations", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ item_id: item.id, locale: "fr", title, slug, excerpt: typeof body.excerpt === "string" ? body.excerpt.slice(0, 500) : null, description: typeof body.description === "string" ? body.description.slice(0, 20000) : "", translation_status: "draft" }) }).catch(() => null);
  if (!translation?.ok) {
    await adminFetch(auth.url!, auth.service!, `catalog_items?id=eq.${encodeURIComponent(item.id)}`, { method: "DELETE" }).catch(() => null);
    return json({ error: "La fiche n’a pas pu être enregistrée. Vérifie le slug et réessaie." }, 409);
  }
  if (body.type === "product") {
    const product = await adminFetch(auth.url!, auth.service!, "product_details", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ item_id: item.id, product_type: typeof body.productType === "string" ? body.productType.trim().slice(0, 80) || "digital" : "digital", store_key: body.storeKey === "academi-digital" ? "academi-digital" : "lsv", availability: "available", cover_image_url: typeof body.coverImageUrl === "string" && /^https:\/\//i.test(body.coverImageUrl) ? body.coverImageUrl.trim() : null, external_purchase_url: typeof body.purchaseUrl === "string" && /^https:\/\//i.test(body.purchaseUrl) ? body.purchaseUrl.trim() : null }) }).catch(() => null);
    if (!product?.ok) {
      await adminFetch(auth.url!, auth.service!, `catalog_items?id=eq.${encodeURIComponent(item.id)}`, { method: "DELETE" }).catch(() => null);
      return json({ error: "Les détails du produit n’ont pas pu être initialisés." }, 502);
    }
  }
  await adminFetch(auth.url!, auth.service!, "audit_logs", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ action: "catalog.create", entity_type: "catalog_item", entity_id: item.id, metadata: { item_type: body.type } }) }).catch(() => null);
  return json({ id: item.id }, 201);
}

export async function PATCH(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) return json({ error: "Identifiant invalide." }, 400);
  const status = body.status === "published" ? "published" : "draft";
  const visibility = body.visibility === "public" ? "public" : "private";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (title.length < 2 || title.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 180) return json({ error: "Titre ou slug invalide." }, 400);
  if (status === "published" && visibility !== "public") return json({ error: "Une publication doit être visible publiquement." }, 400);
  const current = await adminFetch(auth.url!, auth.service!, `catalog_items?id=eq.${encodeURIComponent(body.id)}&select=item_type`);
  const currentRows = current.ok ? await current.json() as { item_type: string }[] : [];
  if (!currentRows.length) return json({ error: "Fiche introuvable." }, 404);
  const isProduct = currentRows[0].item_type === "product";
  const purchaseUrl = typeof body.purchaseUrl === "string" && body.purchaseUrl ? body.purchaseUrl.trim() : null;
  if (isProduct && purchaseUrl && !/^https:\/\//i.test(purchaseUrl)) return json({ error: "Le lien d’achat doit utiliser HTTPS." }, 400);
  const coverImageUrl = typeof body.coverImageUrl === "string" && body.coverImageUrl ? body.coverImageUrl.trim() : null;
  if (isProduct && coverImageUrl && !/^https:\/\//i.test(coverImageUrl)) return json({ error: "L’image de couverture doit utiliser HTTPS." }, 400);
  const amount = body.priceAmount === "" || body.priceAmount === null || body.priceAmount === undefined ? null : Number(body.priceAmount);
  const currency = amount === null ? null : body.currency;
  if (isProduct && amount !== null && (!Number.isFinite(amount) || amount < 0 || !["XOF", "EUR", "USD"].includes(String(currency)))) return json({ error: "Prix ou devise invalide." }, 400);
  const base = await adminFetch(auth.url!, auth.service!, `catalog_items?id=eq.${encodeURIComponent(body.id)}&select=id`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status, visibility, featured: body.featured === true, published_at: status === "published" ? new Date().toISOString() : null }) }).catch(() => null);
  if (!base?.ok || !(await base.json().catch(() => []) as unknown[]).length) return json({ error: "Fiche introuvable ou non modifiable." }, 404);
  const translation = await adminFetch(auth.url!, auth.service!, `catalog_item_translations?item_id=eq.${encodeURIComponent(body.id)}&locale=eq.fr`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ title, slug, excerpt: typeof body.excerpt === "string" ? body.excerpt.slice(0, 500) : null, description: typeof body.description === "string" ? body.description.slice(0, 20000) : "" }) }).catch(() => null);
  if (!translation?.ok || !(await translation.json().catch(() => []) as unknown[]).length) return json({ error: "La fiche existe, mais sa traduction n’a pas été mise à jour." }, 409);
  if (isProduct) {
    const product = await adminFetch(auth.url!, auth.service!, `product_details?item_id=eq.${encodeURIComponent(body.id)}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ product_type: typeof body.productType === "string" ? body.productType.trim().slice(0, 80) || "digital" : "digital", store_key: body.storeKey === "academi-digital" ? "academi-digital" : "lsv", cover_image_url: coverImageUrl, availability: ["available", "coming_soon", "unavailable", "discontinued"].includes(String(body.availability)) ? body.availability : "unavailable", price_amount: amount, currency, external_purchase_url: purchaseUrl }) }).catch(() => null);
    if (!product?.ok) return json({ error: "Les détails commerciaux n’ont pas pu être enregistrés." }, 409);
  }
  await adminFetch(auth.url!, auth.service!, "audit_logs", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ action: "catalog.update", entity_type: "catalog_item", entity_id: body.id, metadata: { status, visibility } }) }).catch(() => null);
  return json({ ok: true });
}

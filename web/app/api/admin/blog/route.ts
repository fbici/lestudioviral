import { env } from "../../../../lib/worker-env";
const cookieName = "lsv_admin";
const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function authorize(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, ""), anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, service = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !service) return null;
  const userResponse = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` } }).catch(() => null);
  if (!userResponse?.ok) return null;
  const user = await userResponse.json() as { id?: string };
  if (!user.id) return null;
  const check = await fetch(`${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`, { headers: { apikey: service, Authorization: `Bearer ${service}` } }).catch(() => null);
  return check?.ok && (await check.json() as unknown[]).length ? { url, service } : null;
}
async function db(url: string, service: string, path: string, init?: RequestInit) { return fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init?.headers ?? {}) } }); }

export async function GET(request: Request) {
  const auth = await authorize(request); if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const params = new URLSearchParams({ select: "id,status,featured,published_at,translations:blog_post_translations(locale,title,slug,excerpt,body,seo_title,seo_description)", order: "published_at.desc.nullslast", limit: "100" });
  const id = new URL(request.url).searchParams.get("id"); if (id && /^[0-9a-f-]{36}$/i.test(id)) params.set("id", `eq.${id}`);
  const response = await db(auth.url, auth.service, `blog_posts?${params}`);
  return response.ok ? json({ posts: await response.json() as unknown[] }) : json({ error: "Impossible de charger le journal." }, 502);
}
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request); if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "", slug = typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!body || title.length < 2 || title.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof body.body !== "string" || body.body.trim().length < 10 || body.body.length > 50000) return json({ error: "Titre, slug ou contenu invalide." }, 400);
  const postResponse = await db(auth.url, auth.service, "blog_posts", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "draft", featured: false }) }).catch(() => null);
  if (!postResponse?.ok) return json({ error: "L’article n’a pas pu être créé." }, 502);
  const [post] = await postResponse.json() as { id: string }[];
  const translationResponse = await db(auth.url, auth.service, "blog_post_translations", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ post_id: post.id, locale: "fr", title, slug, excerpt: typeof body.excerpt === "string" ? body.excerpt.slice(0, 500) : null, body: body.body, seo_title: typeof body.seoTitle === "string" ? body.seoTitle.slice(0, 180) : null, seo_description: typeof body.seoDescription === "string" ? body.seoDescription.slice(0, 320) : null }) }).catch(() => null);
  if (!translationResponse?.ok) { await db(auth.url, auth.service, `blog_posts?id=eq.${post.id}`, { method: "DELETE" }).catch(() => null); return json({ error: "Le slug est peut-être déjà utilisé." }, 409); }
  return json({ id: post.id }, 201);
}
export async function PATCH(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request); if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) return json({ error: "Identifiant invalide." }, 400);
  const title = typeof body.title === "string" ? body.title.trim() : "", slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const text = typeof body.body === "string" ? body.body : "";
  if (title.length < 2 || title.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || text.trim().length < 10 || text.length > 50000) return json({ error: "Titre, slug ou contenu invalide." }, 400);
  const status = body.status === "published" ? "published" : "draft";
  const postResult = await db(auth.url, auth.service, `blog_posts?id=eq.${encodeURIComponent(body.id)}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status, featured: body.featured === true, published_at: status === "published" ? new Date().toISOString() : null }) }).catch(() => null);
  if (!postResult?.ok || !(await postResult.json().catch(() => []) as unknown[]).length) return json({ error: "Article introuvable." }, 404);
  const translation = await db(auth.url, auth.service, `blog_post_translations?post_id=eq.${encodeURIComponent(body.id)}&locale=eq.fr`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ title, slug, body: text, excerpt: typeof body.excerpt === "string" ? body.excerpt.slice(0, 500) : null, seo_title: typeof body.seoTitle === "string" ? body.seoTitle.slice(0, 180) : null, seo_description: typeof body.seoDescription === "string" ? body.seoDescription.slice(0, 320) : null }) }).catch(() => null);
  if (!translation?.ok || !(await translation.json().catch(() => []) as unknown[]).length) return json({ error: "L’article n’a pas pu être mis à jour." }, 409);
  return json({ ok: true });
}

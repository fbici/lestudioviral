import { env } from "../../../../lib/worker-env";

const cookieName = "lsv_admin";
const json = (body: Record<string, unknown>, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
const config = () => ({ url: env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, ""), anon: env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, service: env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY });

async function isAdmin(token: string) {
  const { url, anon, service } = config();
  if (!url || !anon || !service) return false;
  const userResponse = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` } }).catch(() => null);
  if (!userResponse?.ok) return false;
  const user = await userResponse.json() as { id?: string };
  if (!user.id) return false;
  const profileResponse = await fetch(`${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`, { headers: { apikey: service, Authorization: `Bearer ${service}` } }).catch(() => null);
  if (!profileResponse?.ok) return false;
  return (await profileResponse.json() as unknown[]).length > 0;
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const rate = await env.ADMIN_LOGIN_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" });
  if (!rate.success) return json({ error: "Trop de tentatives. Réessaie dans une minute." }, 429);
  const { url, anon, service } = config();
  const missing = [!url && "NEXT_PUBLIC_SUPABASE_URL", !anon && "NEXT_PUBLIC_SUPABASE_ANON_KEY", !service && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean);
  if (missing.length) return json({ error: `Configuration Cloudflare incomplète : ${missing.join(", ")}. Vérifie les bindings du Worker en Production, puis redéploie.` }, 503);
  if (!url || !anon || !service) return json({ error: "Configuration Cloudflare incomplète." }, 503);
  const body = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
  if (!body || typeof body.email !== "string" || typeof body.password !== "string" || body.email.length > 254 || body.password.length > 256) return json({ error: "Identifiants invalides." }, 400);
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email: body.email.trim(), password: body.password }) }).catch(() => null);
  const session = response?.ok ? await response.json() as { access_token?: string; expires_in?: number } : null;
  if (!session?.access_token || !(await isAdmin(session.access_token))) return json({ error: "Identifiants invalides ou compte non autorisé." }, 401);
  const maxAge = Math.min(Math.max(session.expires_in ?? 3600, 60), 3600);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ ok: true }, 200, { "Set-Cookie": `${cookieName}=${session.access_token}; Path=/; HttpOnly${secure}; SameSite=Strict; Max-Age=${maxAge}` });
}

export async function GET(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  return token && await isAdmin(token) ? json({ authenticated: true }) : json({ authenticated: false }, 401);
}

export async function DELETE(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ ok: true }, 200, { "Set-Cookie": `${cookieName}=; Path=/; HttpOnly${secure}; SameSite=Strict; Max-Age=0` });
}

import { env } from "./worker-env";
export const adminCookie = "lsv_admin",
  pendingCookie = "lsv_admin_pending";
export function authConfig() {
  return {
    url: (
      env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
    )?.replace(/\/$/, ""),
    anon:
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    service:
      env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
}
export function requestCookie(request: Request, name = adminCookie) {
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}
export function sessionCookie(
  request: Request,
  token: string,
  name = adminCookie,
  seconds = 3600,
) {
  return `${name}=${token}; Path=/; HttpOnly${new URL(request.url).protocol === "https:" ? "; Secure" : ""}; SameSite=Strict; Max-Age=${seconds}`;
}
export async function authRequest(
  path: string,
  token: string,
  init: RequestInit = {},
) {
  const { url, anon } = authConfig();
  if (!url || !anon) return null;
  return fetch(`${url}/auth/v1/${path}`, {
    ...init,
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  }).catch(() => null);
}
export type AuthFactor = {
  id: string;
  factor_type: string;
  status: string;
  friendly_name?: string;
};
export async function resolveAdminSession(token: string) {
  const { url, anon, service } = authConfig();
  if (!url || !anon || !service || !token || token.length > 16000) return null;
  const response = await authRequest("user", token);
  if (!response?.ok) return null;
  const user = (await response.json().catch(() => null)) as {
    id?: string;
    factors?: AuthFactor[];
  } | null;
  if (!user?.id) return null;
  const profile = await fetch(
    `${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`,
    {
      headers: { apikey: service, Authorization: `Bearer ${service}` },
      cache: "no-store",
    },
  ).catch(() => null);
  if (!profile?.ok) return null;
  const profiles = (await profile.json().catch(() => [])) as { id: string }[];
  if (!profiles[0]) return null;
  // Assurance claims are inspected ONLY after Supabase has validated this exact token.
  let claims: { aal?: string; sub?: string; exp?: number } = {};
  try {
    claims = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
  } catch {}
  const factors = (user.factors || []).filter((f) => f.status === "verified");
  const aal2 =
    claims.aal === "aal2" &&
    claims.sub === user.id &&
    typeof claims.exp === "number" &&
    claims.exp > Date.now() / 1000;
  return {
    url,
    service,
    authUserId: user.id,
    adminId: profiles[0].id,
    factors,
    allFactors: user.factors || [],
    mfaSatisfied: !factors.length || aal2,
    aal2,
  };
}

export type AuthPayload = {
  id?: string;
  access_token?: string;
  totp?: { qr_code: string; secret: string };
};

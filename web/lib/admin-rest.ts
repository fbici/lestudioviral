import { env } from "./worker-env";

export type AdminContext = {
  url: string;
  service: string;
  authUserId: string;
  adminId: string;
};

const cookieName = "lsv_admin";

export const adminJson = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function hasSameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

export async function authorizeAdmin(
  request: Request,
): Promise<AdminContext | null> {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const url = (
    env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.replace(/\/$/, "");
  const anon =
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service =
    env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !service) return null;

  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!userResponse.ok) return null;
  const user = (await userResponse.json()) as { id?: string };
  if (!user.id) return null;

  const profileResponse = await fetch(
    `${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`,
    {
      headers: { apikey: service, Authorization: `Bearer ${service}` },
      cache: "no-store",
    },
  );
  if (!profileResponse.ok) return null;
  const profiles = (await profileResponse.json()) as { id: string }[];
  return profiles[0]
    ? { url, service, authUserId: user.id, adminId: profiles[0].id }
    : null;
}

export function adminFetch(
  context: AdminContext,
  path: string,
  init?: RequestInit,
) {
  return fetch(`${context.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: context.service,
      Authorization: `Bearer ${context.service}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

export async function auditAdminAction(
  context: AdminContext,
  action: string,
  entityType: string,
  entityId?: string,
  metadata: Record<string, unknown> = {},
) {
  const response = await adminFetch(context, "audit_logs", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      admin_user_id: context.adminId,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      metadata,
    }),
  });
  return response.ok;
}

export async function readJsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

export { validUuid } from "./uuid";

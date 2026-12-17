import { resolveAdminSession, requestCookie } from "./admin-session";

export type AdminContext = {
  url: string;
  service: string;
  authUserId: string;
  adminId: string;
};

export const adminJson = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function hasSameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

export async function authorizeAdmin(
  request: Request,
): Promise<AdminContext | null> {
  const token = requestCookie(request);
  if (!token) return null;
  const auth = await resolveAdminSession(token);
  return auth?.mfaSatisfied
    ? {
        url: auth.url,
        service: auth.service,
        authUserId: auth.authUserId,
        adminId: auth.adminId,
      }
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

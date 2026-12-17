import { env } from "../../../../lib/worker-env";
import {
  authorizeAdmin,
  hasSameOrigin,
  adminJson,
  auditAdminAction,
} from "../../../../lib/admin-rest";
import {
  authRequest,
  requestCookie,
  resolveAdminSession,
  sessionCookie,
} from "../../../../lib/admin-session";
export async function GET(request: Request) {
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  const token = requestCookie(request)!;
  const session = await resolveAdminSession(token);
  return adminJson({
    enabled: !!session?.factors.length,
    verified: !!session?.aal2,
  });
}
export async function POST(request: Request) {
  if (!hasSameOrigin(request))
    return adminJson({ error: "Requête refusée." }, 403);
  const auth = await authorizeAdmin(request);
  if (!auth)
    return adminJson({ error: "Session administrateur requise." }, 401);
  if (
    !(await env.ADMIN_LOGIN_LIMIT.limit({ key: `mfa:${auth.authUserId}` }))
      .success
  )
    return adminJson(
      { error: "Trop de tentatives. Réessayez dans une minute." },
      429,
    );
  const token = requestCookie(request)!;
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const session = await resolveAdminSession(token);
  if (!session) return adminJson({ error: "Session expirée." }, 401);
  if (body?.action === "enroll") {
    if (session.factors.length)
      return adminJson(
        {
          error:
            "Le double facteur est déjà actif. Aucun remplacement automatique n’est autorisé.",
        },
        409,
      );
    // Clean up only incomplete factors, never a verified device.
    for (const factor of session.allFactors.filter(
      (f) => f.factor_type === "totp" && f.status === "unverified",
    ))
      await authRequest(`factors/${encodeURIComponent(factor.id)}`, token, {
        method: "DELETE",
      });
    const response = await authRequest("factors", token, {
      method: "POST",
      body: JSON.stringify({
        factor_type: "totp",
        friendly_name: "Le Studio Viral",
        issuer: "Le Studio Viral",
      }),
    });
    const data = response?.ok
      ? ((await response.json()) as import("../../../../lib/admin-session").AuthPayload)
      : null;
    if (!data?.id || !data?.totp?.qr_code)
      return adminJson(
        { error: "Impossible de préparer le double facteur." },
        503,
      );
    return adminJson({
      factorId: data.id,
      qr: data.totp.qr_code,
      secret: data.totp.secret,
    });
  }
  if (body?.action === "verify") {
    if (
      !/^\d{6}$/.test(String(body.code || "")) ||
      typeof body.factorId !== "string"
    )
      return adminJson({ error: "Code ou facteur invalide." }, 400);
    if (
      !session.allFactors.some(
        (f) => f.id === body.factorId && f.status === "unverified",
      )
    )
      return adminJson(
        { error: "Enrôlement introuvable. Recommencez la préparation." },
        400,
      );
    const path = `factors/${encodeURIComponent(body.factorId)}`;
    const r = await authRequest(`${path}/challenge`, token, {
      method: "POST",
      body: "{}",
    });
    const challenge = r?.ok
      ? ((await r.json()) as import("../../../../lib/admin-session").AuthPayload)
      : null;
    if (!challenge?.id)
      return adminJson({ error: "Vérification indisponible." }, 503);
    const v = await authRequest(`${path}/verify`, token, {
      method: "POST",
      body: JSON.stringify({ challenge_id: challenge.id, code: body.code }),
    });
    const data = v?.ok
      ? ((await v.json()) as import("../../../../lib/admin-session").AuthPayload)
      : null;
    if (!data?.access_token)
      return adminJson({ error: "Code incorrect ou expiré." }, 400);
    const elevated = await resolveAdminSession(data.access_token);
    if (!elevated?.aal2)
      return adminJson({ error: "Vérification refusée." }, 401);
    await auditAdminAction(
      auth,
      "security.mfa_enabled",
      "admin_user",
      auth.adminId,
    );
    return Response.json(
      { ok: true },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": sessionCookie(request, data.access_token),
        },
      },
    );
  }
  return adminJson({ error: "Action invalide." }, 400);
}

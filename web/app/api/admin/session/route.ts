import { env } from "../../../../lib/worker-env";
import {
  authConfig,
  authRequest,
  resolveAdminSession,
  requestCookie,
  sessionCookie,
  adminCookie,
  pendingCookie,
} from "../../../../lib/admin-session";
const json = (
  body: Record<string, unknown>,
  status = 200,
  extra: HeadersInit = {},
) => {
  const headers = new Headers(extra);
  headers.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers });
};
const sameOrigin = (r: Request) =>
  r.headers.get("origin") === new URL(r.url).origin;
async function limited(r: Request) {
  return !(
    await env.ADMIN_LOGIN_LIMIT.limit({
      key: `auth:${r.headers.get("cf-connecting-ip") || "unknown"}`,
    })
  ).success;
}
function signedIn(request: Request, token: string) {
  const headers = new Headers();
  headers.append("Set-Cookie", sessionCookie(request, token));
  headers.append("Set-Cookie", sessionCookie(request, "", pendingCookie, 0));
  return json({ ok: true }, 200, headers);
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  if (await limited(request))
    return json(
      { error: "Trop de tentatives. Réessayez dans une minute." },
      429,
      { "Retry-After": "60" },
    );
  const { url, anon, service } = authConfig();
  if (!url || !anon || !service)
    return json(
      { error: "La connexion administrateur est temporairement indisponible." },
      503,
    );
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !body ||
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    body.email.length > 254 ||
    body.password.length > 256
  )
    return json({ error: "Identifiants invalides." }, 400);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(body.email.trim().toLowerCase()),
  );
  const account = Array.from(new Uint8Array(digest))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
  if (
    !(await env.ADMIN_LOGIN_LIMIT.limit({ key: `account:${account}` })).success
  )
    return json(
      { error: "Trop de tentatives. Réessayez dans une minute." },
      429,
      { "Retry-After": "60" },
    );
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: anon, "Content-Type": "application/json" },
    body: JSON.stringify({ email: body.email.trim(), password: body.password }),
    cache: "no-store",
  }).catch(() => null);
  const session = response?.ok
    ? ((await response.json()) as import("../../../../lib/admin-session").AuthPayload)
    : null;
  const auth = session?.access_token
    ? await resolveAdminSession(session.access_token)
    : null;
  if (!auth || !session?.access_token)
    return json(
      { error: "Identifiants invalides ou compte non autorisé." },
      401,
    );
  if (!auth.mfaSatisfied) {
    if (!auth.factors.some((f) => f.factor_type === "totp"))
      return json(
        {
          error:
            "Ce compte utilise un facteur non pris en charge. Contactez votre administrateur.",
        },
        403,
      );
    const headers = new Headers();
    headers.append(
      "Set-Cookie",
      sessionCookie(request, session.access_token, pendingCookie, 300),
    );
    headers.append("Set-Cookie", sessionCookie(request, "", adminCookie, 0));
    return json({ mfaRequired: true }, 200, headers);
  }
  return signedIn(request, session.access_token);
}
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  if (await limited(request))
    return json(
      { error: "Trop de tentatives. Réessayez dans une minute." },
      429,
      { "Retry-After": "60" },
    );
  const token = requestCookie(request, pendingCookie);
  const auth = token ? await resolveAdminSession(token) : null;
  if (!auth || !token)
    return json({ error: "La vérification a expiré. Reconnectez-vous." }, 401);
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!/^\d{6}$/.test(String(body?.code || "")))
    return json({ error: "Saisissez le code à six chiffres." }, 400);
  const factor = auth.factors.find((f) => f.factor_type === "totp");
  if (!factor)
    return json({ error: "Facteur indisponible. Reconnectez-vous." }, 401);
  const challenge = await authRequest(
    `factors/${encodeURIComponent(factor.id)}/challenge`,
    token,
    { method: "POST", body: "{}" },
  );
  const c = challenge?.ok
    ? ((await challenge.json()) as import("../../../../lib/admin-session").AuthPayload)
    : null;
  if (!c?.id)
    return json({ error: "Vérification momentanément indisponible." }, 503);
  const verify = await authRequest(
    `factors/${encodeURIComponent(factor.id)}/verify`,
    token,
    {
      method: "POST",
      body: JSON.stringify({ challenge_id: c.id, code: body!.code }),
    },
  );
  const session = verify?.ok
    ? ((await verify.json()) as import("../../../../lib/admin-session").AuthPayload)
    : null;
  if (!session?.access_token)
    return json({ error: "Code incorrect ou expiré." }, 401);
  const elevated = await resolveAdminSession(session.access_token);
  if (!elevated?.aal2) return json({ error: "Vérification refusée." }, 401);
  return signedIn(request, session.access_token);
}
export async function GET(request: Request) {
  const token = requestCookie(request);
  const auth = token ? await resolveAdminSession(token) : null;
  return auth?.mfaSatisfied
    ? json({ authenticated: true, mfaEnabled: auth.factors.length > 0 })
    : json({ authenticated: false }, 401);
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  const token = requestCookie(request);
  if (token) await authRequest("logout?scope=local", token, { method: "POST" });
  const headers = new Headers();
  headers.append("Set-Cookie", sessionCookie(request, "", adminCookie, 0));
  headers.append("Set-Cookie", sessionCookie(request, "", pendingCookie, 0));
  return json({ ok: true }, 200, headers);
}

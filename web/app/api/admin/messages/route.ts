import {
  adminFetch,
  authorizeAdmin,
  hasSameOrigin,
  readJsonObject,
  validUuid,
  auditAdminAction,
} from "../../../../lib/admin-rest";
import {
  emailConfig,
  sendContactNotification,
  type ContactMessage,
} from "../../../../features/contact/notification";
import { env } from "../../../../lib/worker-env";
const cookieName = "lsv_admin";
const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function authorize(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const url = (
      env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
    )?.replace(/\/$/, ""),
    anon =
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    service =
      env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !service) return null;
  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
  }).catch(() => null);
  if (!userResponse?.ok) return null;
  const user = (await userResponse.json()) as { id?: string };
  if (!user.id) return null;
  const check = await fetch(
    `${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`,
    { headers: { apikey: service, Authorization: `Bearer ${service}` } },
  ).catch(() => null);
  return check?.ok && ((await check.json()) as unknown[]).length
    ? { url, service }
    : null;
}
export async function GET(request: Request) {
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const response = await fetch(
    `${auth.url}/rest/v1/contact_messages?select=id,name,email,organization,request_type,subject,message,locale,status,created_at,internal_note&order=created_at.desc&limit=100`,
    {
      headers: {
        apikey: auth.service,
        Authorization: `Bearer ${auth.service}`,
      },
    },
  ).catch(() => null);
  return response?.ok
    ? json({ messages: (await response.json()) as unknown[] })
    : json({ error: "Impossible de charger les demandes." }, 502);
}
export async function PATCH(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return json({ error: "Requête refusée." }, 403);
  const auth = await authorize(request);
  if (!auth) return json({ error: "Session administrateur requise." }, 401);
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    status?: unknown;
    internalNote?: unknown;
  } | null;
  const statuses = new Set(["new", "in_progress", "resolved", "archived"]);
  if (
    !body ||
    typeof body.id !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(body.id) ||
    typeof body.status !== "string" ||
    !statuses.has(body.status)
  )
    return json({ error: "Mise à jour invalide." }, 400);
  const response = await fetch(
    `${auth.url}/rest/v1/contact_messages?id=eq.${encodeURIComponent(body.id)}`,
    {
      method: "PATCH",
      headers: {
        apikey: auth.service,
        Authorization: `Bearer ${auth.service}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        status: body.status,
        internal_note:
          typeof body.internalNote === "string"
            ? body.internalNote.slice(0, 3000)
            : null,
        resolved_at:
          body.status === "resolved" ? new Date().toISOString() : null,
      }),
    },
  ).catch(() => null);
  if (!response?.ok)
    return json({ error: "La demande n’a pas pu être mise à jour." }, 502);
  const rows = (await response.json()) as unknown[];
  return rows.length
    ? json({ ok: true })
    : json({ error: "Demande introuvable." }, 404);
}

// Explicit, authenticated re-notification of an already stored request; never inserts a duplicate.
export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return json({ error: "Requête refusée." }, 403);
  const context = await authorizeAdmin(request);
  if (!context) return json({ error: "Session administrateur requise." }, 401);
  const body = await readJsonObject(request);
  if (!body || !validUuid(body.id))
    return json({ error: "Identifiant invalide." }, 400);
  const config = emailConfig({
    BREVO_API_KEY: env.BREVO_API_KEY ?? process.env.BREVO_API_KEY,
    BREVO_SENDER_EMAIL:
      env.BREVO_SENDER_EMAIL ?? process.env.BREVO_SENDER_EMAIL,
    BREVO_SENDER_NAME: env.BREVO_SENDER_NAME ?? process.env.BREVO_SENDER_NAME,
  });
  if (!config)
    return json(
      { error: "Configurez la clé API Brevo et un expéditeur validé." },
      503,
    );
  const result = await adminFetch(
    context,
    `contact_messages?id=eq.${body.id}&select=id,name,email,organization,request_type,subject,message,locale,created_at&limit=1`,
  );
  if (!result.ok) return json({ error: "Demande indisponible." }, 502);
  const contact = ((await result.json()) as ContactMessage[])[0];
  if (!contact) return json({ error: "Demande introuvable." }, 404);
  const sent = await sendContactNotification(
    contact,
    config,
    new URL(request.url).origin,
  );
  if (!sent.ok) {
    console.error("Admin contact email failed", {
      contactId: contact.id,
      status: sent.status,
      code: sent.code,
    });
    return json(
      {
        error:
          "Brevo n’a pas accepté la notification. Vérifiez l’expéditeur, la clé API et les journaux Brevo. La demande reste enregistrée.",
      },
      502,
    );
  }
  const audited = await auditAdminAction(
    context,
    "contact.notify",
    "contact_message",
    contact.id,
    { provider: "brevo", messageId: sent.messageId },
  ).catch(() => false);
  return json({
    ok: true,
    ...(!audited
      ? { warning: "Notification acceptée ; journal d’audit indisponible." }
      : {}),
  });
}

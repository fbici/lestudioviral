import { env } from "../../../lib/worker-env";

const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const allowedTypes = new Set(["project", "product", "partnership", "press", "other"]);

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Requête refusée." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Format non accepté." }, 415);

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const rate = await env.CONTACT_LIMIT.limit({ key: ip });
  if (!rate.success) return json({ error: "Trop de demandes. Réessaie dans une minute." }, 429);

  let payload: Record<string, unknown>;
  try { payload = await request.json() as Record<string, unknown>; }
  catch { return json({ error: "Le formulaire est invalide." }, 400); }

  if (typeof payload.website === "string" && payload.website.trim()) return json({ ok: true }, 202);
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const organization = typeof payload.organization === "string" ? payload.organization.trim() : "";
  const subject = typeof payload.subject === "string" ? payload.subject.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const requestType = typeof payload.requestType === "string" ? payload.requestType : "";
  const locale = payload.locale === "en" ? "en" : "fr";
  const token = typeof payload.turnstileToken === "string" ? payload.turnstileToken : "";
  const consent = payload.consent === true;

  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || organization.length > 160 || subject.length < 2 || subject.length > 180 || message.length < 10 || message.length > 5000 || !allowedTypes.has(requestType) || !consent) {
    return json({ error: "Vérifie les champs du formulaire." }, 400);
  }
  const turnstileSecret = env.TURNSTILE_SECRET_KEY ?? process.env.TURNSTILE_SECRET_KEY;
  if (!token || !turnstileSecret) return json({ error: "La vérification anti-spam est indisponible. Réessaie plus tard." }, 503);

  const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret: turnstileSecret, response: token, remoteip: ip }),
  }).then((response) => response.json() as Promise<{ success?: boolean; hostname?: string }>).catch(() => null);
  const host = new URL(request.url).hostname;
  if (!verification?.success || (verification.hostname && verification.hostname !== host)) return json({ error: "La vérification anti-spam a échoué. Réessaie." }, 400);

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return json({ error: "Le formulaire de contact n’est pas encore configuré." }, 503);
  const saved = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/contact_messages`, {
    method: "POST",
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ name, email, organization: organization || null, request_type: requestType, subject, message, locale }),
  }).catch(() => null);
  if (!saved?.ok) {
    console.error("Contact message could not be saved", saved?.status ?? "network");
    return json({ error: "Le message n’a pas pu être enregistré. Réessaie plus tard." }, 503);
  }
  return json({ ok: true }, 201);
}

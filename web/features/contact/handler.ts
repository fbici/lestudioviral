import { translator } from "../../lib/i18n";
import { verifyContactCaptcha } from "./turnstile";
import {
  emailConfig,
  sendContactNotification,
  validEmail,
  type ContactMessage,
  type EmailBindings,
} from "./notification";
type ContactBindings = EmailBindings & {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_LIMIT: {
    limit: (args: { key: string }) => Promise<{
      success: boolean;
    }>;
  };
};
const respond = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
const types = new Set(["project", "product", "partnership", "press", "other"]);
async function boundedJson(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let size = 0;
  const parts: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32000) {
        await reader.cancel();
        return null;
      }
      parts.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const p of parts) {
      bytes.set(p, offset);
      offset += p.byteLength;
    }
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
export async function handleContact(
  request: Request,
  env: ContactBindings,
  fetcher: typeof fetch = fetch,
) {
  const t = translator(
    request.headers.get("accept-language")?.startsWith("en") ? "en" : "fr",
  );
  const json = (body: Record<string, unknown>, status = 200) =>
    respond(
      {
        ...body,
        ...(typeof body.error === "string"
          ? {
              error: t(body.error),
            }
          : {}),
        ...(typeof body.message === "string"
          ? {
              message: t(body.message),
            }
          : {}),
      },
      status,
    );
  const origin = new URL(request.url).origin;
  if (request.headers.get("origin") !== origin)
    return json(
      {
        error: "Requête refusée.",
      },
      403,
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return json(
      {
        error: "Format non accepté.",
      },
      415,
    );
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  try {
    if (
      !(
        await env.CONTACT_LIMIT.limit({
          key: ip,
        })
      ).success
    )
      return json(
        {
          error: "Trop de demandes. Réessayez dans une minute.",
        },
        429,
      );
  } catch {
    return json(
      {
        error: "Le formulaire est temporairement indisponible.",
      },
      503,
    );
  }
  const payload = await boundedJson(request);
  if (!payload)
    return json(
      {
        error: "Le formulaire est invalide ou trop volumineux.",
      },
      400,
    );
  if (typeof payload.website === "string" && payload.website.trim())
    return json(
      {
        ok: true,
        message: "Votre message a bien été reçu.",
      },
      202,
    );
  const field = (key: string) =>
    typeof payload[key] === "string" ? (payload[key] as string).trim() : "";
  const name = field("name"),
    email = field("email").toLowerCase(),
    organization = field("organization"),
    subject = field("subject"),
    message = field("message"),
    requestType = field("requestType"),
    token = field("turnstileToken");
  if (
    name.length < 2 ||
    name.length > 120 ||
    !validEmail(email) ||
    organization.length > 160 ||
    subject.length < 2 ||
    subject.length > 180 ||
    message.length < 10 ||
    message.length > 5000 ||
    !types.has(requestType) ||
    payload.consent !== true ||
    [name, subject, organization].some((v) => /[\x00-\x1f\x7f]/.test(v)) ||
    message.includes("\0") ||
    token.length > 2048
  )
    return json(
      {
        error: "Vérifiez les champs du formulaire.",
      },
      400,
    );
  const config = emailConfig(env),
    supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, ""),
    service = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !service || !env.TURNSTILE_SECRET_KEY)
    return json(
      {
        error:
          "Le formulaire est temporairement indisponible. Vous pouvez nous écrire à lestudioviral@gmail.com.",
      },
      503,
    );
  if (!token)
    return json(
      {
        error: "Validez le contrôle anti-spam avant l’envoi.",
      },
      400,
    );
  const verification = await verifyContactCaptcha(
    request,
    env.TURNSTILE_SECRET_KEY,
    token,
    fetcher,
  );
  if (!verification.ok)
    return json(
      {
        error: verification.error,
        code: verification.code,
      },
      verification.status,
    );
  const contact: ContactMessage = {
    id: crypto.randomUUID(),
    name,
    email,
    organization: organization || null,
    request_type: requestType,
    subject,
    message,
    locale: payload.locale === "en" ? "en" : "fr",
    created_at: new Date().toISOString(),
  };
  const saved = await fetcher(`${supabaseUrl}/rest/v1/contact_messages`, {
    method: "POST",
    headers: {
      apikey: service,
      Authorization: `Bearer ${service}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify(contact),
  }).catch(() => null);
  if (!saved?.ok) {
    console.error("Contact storage failed", {
      status: saved?.status || 0,
    });
    return json(
      {
        error: "Le message n’a pas pu être enregistré. Réessayez plus tard.",
      },
      503,
    );
  }
  const notification = config
    ? await sendContactNotification(contact, config, origin, fetcher)
    : {
        ok: false as const,
        status: 0,
        code: "provider_not_configured",
      };
  if (!notification.ok)
    console.error("Contact email not accepted; message retained in admin", {
      contactId: contact.id,
      status: notification.status,
      code: notification.code,
    });
  return json(
    {
      ok: true,
      message:
        "Votre message a bien été reçu. Merci pour votre confiance, nous reviendrons vers vous.",
      notification: notification.ok ? "accepted" : "not_sent",
    },
    notification.ok ? 201 : 202,
  );
}

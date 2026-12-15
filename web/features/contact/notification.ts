export const CONTACT_RECIPIENT = "lestudioviral@gmail.com";
export const requestLabels: Record<string, string> = {
  project: "Nouveau projet",
  product: "Produit numérique",
  partnership: "Partenariat",
  press: "Presse & communication",
  other: "Autre demande",
};
export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  request_type: string;
  subject: string;
  message: string;
  locale: "fr" | "en";
  created_at: string;
};
export type EmailConfig = {
  apiKey: string;
  senderEmail: string;
  senderName: string;
};
export type EmailBindings = {
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
};
export function emailConfig(env: EmailBindings): EmailConfig | null {
  const apiKey = env.BREVO_API_KEY?.trim();
  const senderEmail = env.BREVO_SENDER_EMAIL?.trim() || CONTACT_RECIPIENT;
  if (!apiKey || !validEmail(senderEmail)) return null;
  return {
    apiKey,
    senderEmail,
    senderName: cleanHeader(
      env.BREVO_SENDER_NAME?.trim() || "Le Studio Viral",
    ).slice(0, 100),
  };
}
export function validEmail(email: string) {
  return (
    /^[^\s@<>"\\\x00-\x1f\x7f]+@[^\s@<>"\\\x00-\x1f\x7f]+\.[^\s@<>"\\\x00-\x1f\x7f]+$/.test(
      email,
    ) && email.length <= 254
  );
}
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
const cleanHeader = (value: string) =>
  value.replace(/[\x00-\x1f\x7f]/g, " ").trim();
export function contactEmail(message: ContactMessage, siteOrigin: string) {
  const type = requestLabels[message.request_type] || requestLabels.other;
  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Porto-Novo",
  }).format(new Date(message.created_at));
  const reply = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent("Re : " + message.subject)}`;
  const admin = new URL(
    "/bureau-prive-lsv-7c2a91e4f683b6d0/messages",
    siteOrigin,
  ).href;
  const logo = new URL("/brand/lsv-crest.jpg", siteOrigin).href;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:11px 0;color:#9d9485;font:12px Arial,sans-serif;width:115px;vertical-align:top">${label}</td><td style="padding:11px 0;color:#eee6d6;font:14px/1.6 Arial,sans-serif;word-break:break-word">${escape(value)}</td></tr>`;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nouvelle demande — Le Studio Viral</title></head><body style="margin:0;padding:0;background:#efede7"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(message.name)} vous écrit : ${escape(message.subject)}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#efede7"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#121316;border:1px solid #4c402b;border-radius:12px;overflow:hidden"><tr><td style="height:5px;background:#c5a15c"></td></tr><tr><td style="padding:30px 30px 22px"><table role="presentation" width="100%"><tr><td width="68" style="vertical-align:middle"><img src="${escape(logo)}" width="52" height="52" alt="Le Studio Viral" style="display:block;border:0;border-radius:50%"></td><td style="font:24px Georgia,serif;color:#dec17d;vertical-align:middle">LSV<span style="font:10px Arial,sans-serif;color:#c6bba6;letter-spacing:3px"> &nbsp; LE STUDIO VIRAL</span></td></tr></table><p style="margin:28px 0 10px;color:#d0b270;font:12px Arial,sans-serif">${escape(type)}</p><h1 style="margin:0;color:#f1e7d2;font:normal 34px/1.15 Georgia,serif">Une nouvelle idée<br>vient d’arriver.</h1><p style="color:#bfb6a6;font:14px/1.8 Arial,sans-serif;margin:22px 0">Bonjour l’équipe,<br><strong style="color:#eee4d0">${escape(message.name)}</strong> vient de prendre contact avec Le Studio Viral. Voici sa demande, prête à être prise en main.</p><table role="presentation" width="100%" cellspacing="0" style="border-top:1px solid #423a2d;border-bottom:1px solid #423a2d">${row("Contact", message.name)}${row("E-mail", message.email)}${message.organization ? row("Organisation", message.organization) : ""}${row("Objet", message.subject)}${row("Reçu le", date + " (Bénin)")}</table><h2 style="font:normal 23px Georgia,serif;color:#ddc58d;margin:27px 0 14px">Son message</h2><div style="padding:20px;border:1px solid #443b2d;border-radius:6px;background:#1c1d20;color:#e4ddce;font:14px/1.9 Arial,sans-serif;word-break:break-word">${escape(message.message).replace(/\r?\n/g, "<br>")}</div><table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:27px"><tr><td style="background:#cfad64;border-radius:5px"><a href="${escape(reply)}" style="display:inline-block;padding:15px 20px;color:#1a1710;text-decoration:none;font:bold 13px Arial,sans-serif">Répondre à ${escape(message.name.split(/\s+/)[0])} &nbsp; ↗</a></td></tr></table><p style="font:12px/1.8 Arial,sans-serif;color:#a99e8b;margin:20px 0 0">Le bouton « Répondre » de votre messagerie est également configuré pour écrire directement à cette personne.</p><p style="margin:14px 0 0"><a href="${escape(admin)}" style="font:12px Arial,sans-serif;color:#d7bd80">Consulter la demande dans l’administration →</a></p></td></tr><tr><td style="padding:20px 30px;border-top:1px solid #40382a;color:#8f877a;font:11px/1.8 Arial,sans-serif">Formulaire officiel du Studio Viral · Réf. ${escape(message.id.slice(0, 8))}<br>Ce message contient des données de contact privées. Merci de le conserver dans le cadre du suivi de cette demande.</td></tr></table></td></tr></table></body></html>`;
  const text = `LE STUDIO VIRAL — Nouvelle demande\n\nBonjour l’équipe,\n${message.name} vient de nous contacter.\n\nType : ${type}\nNom : ${message.name}\nE-mail : ${message.email}\nOrganisation : ${message.organization || "Non précisée"}\nObjet : ${message.subject}\nReçu le : ${date} (Bénin)\n\nSON MESSAGE\n${message.message}\n\nRépondre : ${message.email}\nAdministration : ${admin}\nRéférence : ${message.id}`;
  return {
    subject: `[LSV · ${type}] ${cleanHeader(message.subject)}`.slice(0, 240),
    htmlContent: html,
    textContent: text,
  };
}
export async function sendContactNotification(
  message: ContactMessage,
  config: EmailConfig,
  origin: string,
  fetcher: typeof fetch = fetch,
) {
  const template = contactEmail(message, origin);
  try {
    const response = await fetcher("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": config.apiKey,
        "Content-Type": "application/json",
        accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        sender: { name: config.senderName, email: config.senderEmail },
        to: [{ email: CONTACT_RECIPIENT, name: "Le Studio Viral" }],
        replyTo: { email: message.email, name: cleanHeader(message.name) },
        ...template,
        tags: ["lsv-contact", message.request_type],
        headers: { IdempotencyKey: `lsv-contact-${message.id}` },
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      messageId?: unknown;
      code?: unknown;
    } | null;
    if (!response.ok || typeof data?.messageId !== "string")
      return {
        ok: false as const,
        status: response.status,
        code:
          typeof data?.code === "string"
            ? data.code.slice(0, 80)
            : "provider_error",
      };
    return { ok: true as const, messageId: data.messageId };
  } catch {
    return { ok: false as const, status: 0, code: "network_or_timeout" };
  }
}

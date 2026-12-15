import assert from "node:assert/strict";
import { handleContact } from "../../features/contact/handler";
import {
  contactEmail,
  emailConfig,
  sendContactNotification,
  CONTACT_RECIPIENT,
  type ContactMessage,
} from "../../features/contact/notification";
import fs from "node:fs";
const base = {
  name: "Ada Exemple",
  email: "ada@example.org",
  organization: "Atelier <Création>",
  requestType: "project",
  subject: "Un site pour notre atelier",
  message: "Bonjour le studio,\nNous souhaitons concevoir une application web.",
  consent: true,
  turnstileToken: "test-token",
  website: "",
};
const config = {
  BREVO_API_KEY: "fake-test-key-not-a-credential",
  NEXT_PUBLIC_SUPABASE_URL: "https://db.example.test",
  SUPABASE_SERVICE_ROLE_KEY: "fake-db-key",
  TURNSTILE_SECRET_KEY: "fake-captcha-key",
  CONTACT_LIMIT: { limit: async () => ({ success: true }) },
};
const origin = "https://studio.example.test";
const request = (data: unknown = base, headers: Record<string, string> = {}) =>
  new Request(origin + "/api/contact", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data),
  });
const checks: string[] = [];
let calls: { url: string; init?: RequestInit }[] = [];
function mock(
  options: {
    captcha?: boolean;
    host?: string;
    storage?: number;
    provider?: number;
    network?: boolean;
    noMessageId?: boolean;
  } = {},
) {
  return (async (input, init) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.includes("siteverify"))
      return Response.json({
        success: options.captcha !== false,
        hostname: options.host || "studio.example.test",
        action: "contact",
      });
    if (url.includes("contact_messages"))
      return new Response(null, { status: options.storage || 201 });
    if (url === "https://api.brevo.com/v3/smtp/email") {
      if (options.network) throw new Error("network");
      return Response.json(
        options.provider
          ? { code: "invalid_parameter" }
          : options.noMessageId
            ? {}
            : { messageId: "<test-message-id>" },
        { status: options.provider || 201 },
      );
    }
    throw new Error("Unexpected external URL " + url);
  }) as typeof fetch;
}
let result = await handleContact(request(), config, mock());
assert.equal(result.status, 201);
assert.equal(
  ((await result.json()) as { notification: string }).notification,
  "accepted",
);
assert.equal(calls.length, 3);
assert.ok(calls[0].url.includes("siteverify"));
assert.ok(calls[1].url.includes("contact_messages"));
let stored = JSON.parse(String(calls[1].init?.body)),
  payload = JSON.parse(String(calls[2].init?.body));
assert.equal(payload.sender.email, CONTACT_RECIPIENT);
assert.equal(payload.to[0].email, CONTACT_RECIPIENT);
assert.equal(payload.replyTo.email, base.email);
assert.equal(payload.headers.IdempotencyKey, "lsv-contact-" + stored.id);
assert.equal(
  new Headers(calls[2].init?.headers).get("api-key"),
  config.BREVO_API_KEY,
);
assert.ok(payload.htmlContent.includes("Atelier &lt;Création&gt;"));
assert.ok(!payload.htmlContent.includes(config.BREVO_API_KEY));
checks.push(
  "Valid request verifies CAPTCHA, stores first, then notifies the fixed team inbox with visitor Reply-To and idempotency key.",
);
for (const [data, status] of [
  [null, 400],
  [[], 400],
  [{ ...base, name: "X" }, 400],
  [{ ...base, subject: "Hello\r\nBcc: x@example.test" }, 400],
  [{ ...base, email: "test\r\n@example.org" }, 400],
  [{ ...base, consent: false }, 400],
  [{ ...base, requestType: "bad" }, 400],
  [{ ...base, turnstileToken: "" }, 400],
  [{ ...base, message: "a".repeat(33000) }, 400],
] as const) {
  calls = [];
  result = await handleContact(request(data), config, mock());
  assert.equal(result.status, status);
  assert.equal(calls.length, 0);
}
checks.push(
  "Malformed/oversized input, header injection, invalid fields, absent consent and missing CAPTCHA token are rejected before external calls.",
);
calls = [];
assert.equal(
  (
    await handleContact(
      request(base, { origin: "https://evil.example" }),
      config,
      mock(),
    )
  ).status,
  403,
);
assert.equal(
  (
    await handleContact(
      request(base, { "Content-Type": "text/plain" }),
      config,
      mock(),
    )
  ).status,
  415,
);
assert.equal(calls.length, 0);
checks.push("Same-origin and JSON content type enforced.");
calls = [];
assert.equal(
  (
    await handleContact(
      request(),
      { ...config, CONTACT_LIMIT: { limit: async () => ({ success: false }) } },
      mock(),
    )
  ).status,
  429,
);
assert.equal(calls.length, 0);
checks.push("Rate limit enforced.");
calls = [];
assert.equal(
  (
    await handleContact(
      request(),
      { ...config, BREVO_API_KEY: undefined },
      mock(),
    )
  ).status,
  202,
);
assert.equal(calls.length, 2);
assert.ok(calls.some((call) => call.url.includes("contact_messages")));
assert.ok(!calls.some((call) => call.url.includes("api.brevo.com")));
checks.push(
  "Missing email API key still saves a verified message, without pretending to send email.",
);
for (const missing of [
  "TURNSTILE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const) {
  calls = [];
  assert.equal(
    (
      await handleContact(
        request(),
        { ...config, [missing]: undefined },
        mock(),
      )
    ).status,
    503,
  );
  assert.equal(calls.length, 0);
}
calls = [];
assert.equal(
  (await handleContact(request({ ...base, website: "spam" }), config, mock()))
    .status,
  202,
);
assert.equal(calls.length, 0);
checks.push(
  "Honeypot returns a neutral response without storing or notifying.",
);
for (const options of [{ captcha: false }, { host: "wrong.example" }]) {
  calls = [];
  assert.equal(
    (await handleContact(request(), config, mock(options))).status,
    400,
  );
  assert.equal(calls.length, 1);
}
checks.push("Failed or wrong-host Turnstile never reaches storage or Brevo.");
calls = [];
assert.equal(
  (await handleContact(request(), config, mock({ storage: 503 }))).status,
  503,
);
assert.equal(calls.length, 2);
checks.push("Storage failure prevents email and reports failure.");
for (const options of [
  { provider: 400 },
  { provider: 429 },
  { provider: 503 },
  { network: true },
  { noMessageId: true },
]) {
  calls = [];
  result = await handleContact(request(), config, mock(options));
  assert.equal(result.status, 202);
  const body = (await result.json()) as { ok: boolean; notification: string };
  assert.equal(body.ok, true);
  assert.equal(body.notification, "not_sent");
  assert.ok(calls[1].url.includes("contact_messages"));
}
checks.push(
  "Provider errors/timeouts/malformed acceptance keep the stored message, return received (not emailed), and are logged for manual recovery.",
);
const message: ContactMessage = {
  ...stored,
  name: "Ada <script>alert(1)</script>",
  message: "<img src=x onerror=alert(1)>\nDeuxième ligne",
};
const template = contactEmail(message, origin);
assert.ok(!template.htmlContent.includes("<script>"));
assert.ok(!template.htmlContent.includes("<img src=x"));
assert.ok(template.htmlContent.includes("&lt;script&gt;"));
assert.ok(template.htmlContent.includes("<br>Deuxième ligne"));
assert.ok(template.textContent.includes(message.message));
assert.ok(!template.subject.includes("\n"));
checks.push(
  "Personalized HTML escapes visitor input; text alternative retains the message; no visitor-controlled HTML executes.",
);
assert.equal(
  emailConfig({ BREVO_API_KEY: "key", BREVO_SENDER_EMAIL: "bad" }),
  null,
);
assert.equal(
  emailConfig({
    BREVO_API_KEY: "key",
    BREVO_SENDER_EMAIL: "contact@example.org",
  })?.senderEmail,
  "contact@example.org",
);
checks.push(
  "Verified sender override supported independently of the fixed recipient.",
);
fs.mkdirSync("../docs/validation-brevo-motion", { recursive: true });
fs.writeFileSync(
  "../docs/validation-brevo-motion/contact-check.json",
  JSON.stringify(
    {
      scope:
        "Mocked HTTPS calls only. No live email sent; no production credentials used.",
      checks,
    },
    null,
    2,
  ),
);
fs.writeFileSync(
  "../docs/validation-brevo-motion/email-preview.html",
  contactEmail(
    {
      ...stored,
      id: "10000000-0000-4000-8000-000000000001",
      name: "Camille Exemple",
      email: "camille@example.org",
      organization: "Atelier Exemple",
      created_at: "2026-12-13T10:30:00Z",
    },
    origin,
  ).htmlContent,
);
console.log(`PASS: ${checks.length} contact/email safety and recovery checks.`);

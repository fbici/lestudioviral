import assert from "node:assert/strict";
import fs from "node:fs";
import { verifyContactCaptcha } from "../../features/contact/turnstile";
import { handleContact } from "../../features/contact/handler";
const checks: string[] = [],
  logs: unknown[] = [];
const oldLog = console.error;
console.error = (...args) => logs.push(args);
const secret = "fixture-private-key-not-a-credential",
  token = "fixture-sensitive-single-use-token";
const req = new Request("https://studio.example.test/api/contact", {
  headers: { "cf-connecting-ip": "192.0.2.1" },
});
const mock = (response: unknown, status = 200) =>
  (async (_input: unknown, init?: RequestInit) => {
    const params = new URLSearchParams(String(init?.body));
    assert.equal(params.get("secret"), secret);
    assert.equal(params.get("response"), token);
    return Response.json(response, { status });
  }) as typeof fetch;
try {
  assert.equal(
    (
      await verifyContactCaptcha(
        req,
        ` ${secret}\n`,
        token,
        mock({
          success: true,
          hostname: "studio.example.test",
          action: "contact",
        }),
      )
    ).ok,
    true,
  );
  checks.push(
    "Valid hostname/action accepted; pasted whitespace removed from secret, no protection bypass",
  );
  for (const [providerCode, code, status] of [
    ["invalid-input-secret", "captcha_configuration", 503],
    ["missing-input-secret", "captcha_configuration", 503],
    ["timeout-or-duplicate", "captcha_expired", 400],
    ["invalid-input-response", "captcha_invalid", 400],
    ["internal-error", "captcha_unavailable", 503],
  ] as const) {
    for (const httpStatus of [200, 400]) {
      const r = await verifyContactCaptcha(
        req,
        secret,
        token,
        mock({ success: false, "error-codes": [providerCode] }, httpStatus),
      );
      assert.equal(r.ok, false);
      if (!r.ok) {
        assert.equal(r.code, code);
        assert.equal(r.status, status);
      }
    }
  }
  for (const [status, body] of [
    [502, "upstream failure"],
    [200, "not json"],
    [200, "null"],
    [200, "[]"],
    [200, "{}"],
    [503, JSON.stringify({ success: true, hostname: "studio.example.test" })],
  ] as const) {
    const r = await verifyContactCaptcha(
      req,
      secret,
      token,
      (async () => new Response(body, { status })) as typeof fetch,
    );
    assert.ok(!r.ok && r.code === "captcha_unavailable");
  }
  assert.ok(JSON.stringify(logs).includes('"httpStatus":400'));
  checks.push(
    "HTTP 400 structured refusals parsed just like HTTP 200; HTTP/non-JSON/shape failures remain closed; non-2xx success never accepted",
  );
  for (const value of [
    { success: true, hostname: "evil.example", action: "contact" },
    { success: true, hostname: "studio.example.test" },
    { success: true, hostname: "studio.example.test", action: "" },
    { success: true },
    { success: true, hostname: "studio.example.test", action: "login" },
  ])
    assert.equal(
      (await verifyContactCaptcha(req, secret, token, mock(value))).ok,
      false,
    );
  const unavailable = await verifyContactCaptcha(
    req,
    secret,
    token,
    (async () => {
      throw new Error(secret + token);
    }) as typeof fetch,
  );
  assert.ok(!unavailable.ok && unavailable.status === 503);
  checks.push(
    "Invalid secret, invalid response, expired/replayed token, provider failure, missing/wrong hostname and wrong action classified and rejected",
  );
  assert.ok(!JSON.stringify(logs).includes(secret));
  assert.ok(!JSON.stringify(logs).includes(token));
  assert.ok(!JSON.stringify(logs).includes("192.0.2.1"));
  assert.ok(JSON.stringify(logs).includes("hostname_mismatch"));
  checks.push(
    "Operational error codes logged, never secret/token/IP/contact content",
  );
  const payload = {
    name: "Ada Exemple",
    email: "ada@example.org",
    subject: "A project",
    message: "Please discuss this example project.",
    requestType: "project",
    consent: true,
    turnstileToken: token,
  };
  let upstreamCalls = 0;
  const r = await handleContact(
    new Request("https://studio.example.test/api/contact", {
      method: "POST",
      headers: {
        origin: "https://studio.example.test",
        "content-type": "application/json",
        "accept-language": "en",
      },
      body: JSON.stringify(payload),
    }),
    {
      NEXT_PUBLIC_SUPABASE_URL: "https://db.example.test",
      SUPABASE_SERVICE_ROLE_KEY: "fixture-db",
      TURNSTILE_SECRET_KEY: secret,
      CONTACT_LIMIT: { limit: async () => ({ success: true }) },
    },
    (async () => {
      upstreamCalls++;
      return Response.json(
        {
          success: false,
          "error-codes": ["invalid-input-secret"],
        },
        { status: 400 },
      );
    }) as typeof fetch,
  );
  assert.equal(r.status, 503);
  const data = (await r.json()) as { code: string; error: string };
  assert.equal(data.code, "captcha_configuration");
  assert.ok(data.error.startsWith("The studio needs"));
  assert.equal(upstreamCalls, 1);
  checks.push(
    "English API reports configuration error accurately; neither storage nor Brevo called on CAPTCHA refusal",
  );
  fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-i18n-services/turnstile.json",
    JSON.stringify(
      {
        status: "PASS",
        scope: "Isolated mocked provider, no real secret/mail",
        checks,
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} Turnstile classification/safety groups`);
} finally {
  console.error = oldLog;
}

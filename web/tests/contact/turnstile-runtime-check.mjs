import assert from "node:assert/strict";
import fs from "node:fs";
import { transformWithOxc } from "vite";
import { Miniflare } from "miniflare";

// Real workerd runtime, same date/flags as the deployed Worker. No production keys.
const source = fs.readFileSync("features/contact/turnstile.ts", "utf8");
const { code } = await transformWithOxc(source, "turnstile.ts");
const script = `${code}
export default { async fetch(request) {
  const scenario = new URL(request.url).pathname;
  const stub = async () => {
    if (scenario === '/bad-secret') return Response.json({success:false,'error-codes':['invalid-input-secret']},{status:400});
    if (scenario === '/missing-action') return Response.json({success:true,hostname:'runtime.example.test'});
    if (scenario === '/valid') return Response.json({success:true,hostname:'runtime.example.test',action:'contact'});
    if (scenario === '/http') return new Response('upstream down',{status:502});
    if (scenario === '/malformed') return new Response('not json');
    if (scenario === '/exception') throw new TypeError('MUST_NOT_LOG_PRIVATE_FIXTURE');
    throw new Error('Unknown isolated scenario');
  };
  const result = await verifyContactCaptcha(request, 'intentionally-invalid-test-key', 'invalid-test-token', scenario === '/live-invalid-secret' ? fetch : stub);
  return Response.json(result);
}};`;
const logs = [];
const mf = new Miniflare({
  handleStructuredLogs: (entry) => logs.push(JSON.stringify(entry)),
  workers: [
    {
      config: {
        name: "turnstile-regression",
        compatibilityDate: "2026-12-05",
        compatibilityFlags: ["nodejs_compat"],
        manifest: {
          mainModule: "index.js",
          modules: { "index.js": { type: "esm", contents: script } },
        },
      },
    },
  ],
});
const checks = [];
try {
  for (const [scenario, code] of [
    ["bad-secret", "captcha_configuration"],
    ["missing-action", "captcha_invalid"],
    ["http", "captcha_unavailable"],
    ["malformed", "captcha_unavailable"],
    ["exception", "captcha_unavailable"],
  ]) {
    const result = await (
      await mf.dispatchFetch(`https://runtime.example.test/${scenario}`)
    ).json();
    assert.equal(result.ok, false);
    assert.equal(result.code, code);
    checks.push(scenario);
  }
  assert.equal(
    (
      await (
        await mf.dispatchFetch("https://runtime.example.test/valid")
      ).json()
    ).ok,
    true,
  );
  checks.push("valid hostname/action accepted in workerd");
  if (process.env.TURNSTILE_LIVE_INVALID_KEY_TEST === "1") {
    // Deliberately invalid, non-sensitive values only; never contact the storage/email APIs.
    const result = await (
      await mf.dispatchFetch("https://runtime.example.test/live-invalid-secret")
    ).json();
    assert.equal(result.code, "captcha_configuration");
    checks.push(
      "Real Siteverify with deliberately invalid key returns classified configuration error, not a false outage",
    );
  }
  assert.ok(!logs.join().includes("MUST_NOT_LOG_PRIVATE_FIXTURE"));
  fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-i18n-services/turnstile-runtime.json",
    JSON.stringify(
      {
        status: "PASS",
        runtime: "workerd / Miniflare",
        checks,
        liveInvalidKeyTest: process.env.TURNSTILE_LIVE_INVALID_KEY_TEST === "1",
        scope:
          "No production keys, valid tokens, personal data, storage operations or email",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} workerd Turnstile checks`);
} finally {
  await mf.dispose();
}

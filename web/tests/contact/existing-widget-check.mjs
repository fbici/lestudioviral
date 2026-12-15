import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [],
  checks = [];
page.on("pageerror", (error) => errors.push(error.message));
const base = process.env.PUBLIC_BASE || "http://127.0.0.1:5175";
try {
  // Only intercept the public widget script to inspect server-to-browser wiring.
  // No token issued and no contact submitted; this is not an end-to-end CAPTCHA test.
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.turnstile={render:function(el,o){window.fixtureWidgetOptions={sitekey:o.sitekey,action:o.action,language:o.language};return 'public-key-wiring-only';},remove:function(){},reset:function(){}};",
    }),
  );
  for (const [path, language] of [
    ["/contact", "fr"],
    ["/en/contact", "en"],
  ]) {
    const response = await page.goto(base + path, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => !!window.fixtureWidgetOptions, null, {
      timeout: 20000,
    });
    console.log("Widget options loaded:", path);
    assert.deepEqual(await page.evaluate(() => window.fixtureWidgetOptions), {
      sitekey: "0x4AAAAAAGjR4mv52EgcX_gx",
      action: "contact",
      language,
    });
    const submit = page.locator(".contact-form button[type=submit]");
    assert.ok(await submit.isDisabled(), "No token means no submission");
    checks.push(
      `${path}: configured existing public key, contact action and ${language} locale reach widget; sending blocked without token`,
    );
  }
  assert.deepEqual(errors, []);
  fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-i18n-services/existing-widget.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        errors,
        scope:
          "Compiled Worker runtime with configured public key; public script mocked only for inspection. No secret retrieval, real challenge, valid token, storage or email. Destination validation pending.",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} compiled existing-widget wiring checks`);
} finally {
  await browser.close();
}

import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
const errors = [],
  requests = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
  route.fulfill({
    contentType: "application/javascript",
    body: `window.turnstile={render:function(el,options){window.testCaptchaCallback=options.callback;setTimeout(function(){options.callback('fixture-token');},0);return 'fixture-widget';},reset:function(){setTimeout(function(){window.testCaptchaCallback('renewed-token');},20);},remove:function(){}};`,
  }),
);
let fail = true;
await page.route("**/api/contact", async (route) => {
  requests.push(route.request().postDataJSON());
  await new Promise((r) => setTimeout(r, 120));
  return route.fulfill({
    status: fail ? 503 : 202,
    json: fail
      ? { error: "Erreur de test : réessayez." }
      : {
          ok: true,
          message: "Votre message a bien été reçu. Merci pour votre confiance.",
          notification: "not_sent",
        },
  });
});
await page.goto(
  "http://127.0.0.1:5174/tests/visual/index.html?view=detail-contact",
  { waitUntil: "networkidle" },
);
await page.getByLabel("Nom complet").fill("Ada Exemple");
await page.getByLabel("Adresse e-mail").fill("ada@example.org");
await page.getByLabel("Type de demande").selectOption("project");
await page.getByLabel("Objet", { exact: true }).fill("Un projet de site");
await page
  .getByLabel("Message", { exact: true })
  .fill("Bonjour, nous aimerions parler d’un projet web.");
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.getByRole("status").filter({ hasText: "Erreur de test" }).waitFor();
assert.equal(await page.getByLabel("Nom complet").inputValue(), "Ada Exemple");
await page
  .getByRole("button", { name: "Envoyer le message" })
  .waitFor({ state: "visible" });
await page.waitForTimeout(60);
fail = false;
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page
  .getByRole("status")
  .filter({ hasText: "Votre message a bien été reçu" })
  .waitFor();
assert.equal(await page.getByLabel("Nom complet").inputValue(), "");
assert.equal(requests.length, 2);
assert.equal(requests[0].consent, true);
assert.equal(requests[1].turnstileToken, "renewed-token");
assert.equal(
  await page
    .getByRole("link", { name: "lestudioviral@gmail.com ↗" })
    .getAttribute("href"),
  "mailto:lestudioviral@gmail.com",
);
assert.equal(errors.length, 0, JSON.stringify(errors));
fs.mkdirSync("../docs/validation-brevo-motion", { recursive: true });
fs.writeFileSync(
  "../docs/validation-brevo-motion/form-check.json",
  JSON.stringify(
    {
      scope: "Isolated form, mocked Turnstile and API; no actual email.",
      checks: [
        "Failed request keeps inputs",
        "CAPTCHA reset after consumed attempt",
        "Retry uses renewed token",
        "Stored request (202) clears form and confirms receipt, without claiming email delivery",
        "No automatic duplicate submissions",
        "Direct email fallback present",
      ],
      errors,
    },
    null,
    2,
  ),
);
console.log("PASS: 6 contact form interaction checks.");
await browser.close();

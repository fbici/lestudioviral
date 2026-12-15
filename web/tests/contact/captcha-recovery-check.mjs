import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ headless: true }),
  page = await browser.newPage();
const errors = [],
  requests = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
  route.fulfill({
    contentType: "application/javascript",
    body: `window.turnstile={render:function(el,o){window.captchaOptions=o;setTimeout(()=>o.callback('fresh-token'),10);return 'fixture'},remove:function(){},reset:function(){setTimeout(()=>window.captchaOptions.callback('renewed-token'),90)}};`,
  }),
);
let configuration = false;
await page.route("**/api/contact", async (route) => {
  requests.push({
    body: route.request().postDataJSON(),
    language: route.request().headers()["accept-language"],
  });
  await new Promise((r) => setTimeout(r, 100));
  return route.fulfill({
    status: configuration ? 503 : 400,
    json: {
      code: configuration ? "captcha_configuration" : "captcha_expired",
      error: configuration
        ? "The studio needs to check the anti-spam configuration."
        : "Verification expired. Please verify again.",
    },
  });
});
try {
  await page.goto(
    "http://127.0.0.1:5174/tests/visual/index.html?view=detail-contact-en",
    { waitUntil: "networkidle" },
  );
  assert.equal(
    await page.evaluate(() => window.captchaOptions.action),
    "contact",
  );
  assert.equal(await page.evaluate(() => window.captchaOptions.language), "en");
  await page.getByLabel("Full name").fill("Ada Exemple");
  await page.getByLabel("Email address").fill("ada@example.org");
  await page.getByLabel("Enquiry type").selectOption("project");
  await page.getByLabel("Subject", { exact: true }).fill("A project");
  await page
    .getByLabel("Message", { exact: true })
    .fill("We would like to discuss a digital project.");
  await page.getByRole("checkbox").check();
  const button = page.getByRole("button", { name: "Send message" });
  await button.click();
  assert.ok(await button.isDisabled());
  await page
    .getByRole("status")
    .filter({ hasText: "Verification expired" })
    .waitFor();
  await page.waitForTimeout(180);
  assert.equal(await page.getByRole("status").innerText(), "");
  assert.ok(await button.isEnabled());
  assert.equal(await page.getByLabel("Full name").inputValue(), "Ada Exemple");
  assert.equal(requests.length, 1);
  assert.equal(requests[0].body.locale, "en");
  assert.equal(requests[0].language, "en");
  checks.push(
    "English form sends locale/language and contact action; in-flight duplicate blocked; expired token prompts refresh, then stale red notice clears while inputs remain",
  );
  configuration = true;
  await button.click();
  await page.getByRole("status").filter({ hasText: "configuration" }).waitFor();
  await page.waitForTimeout(180);
  assert.ok(await button.isDisabled());
  assert.ok(
    (await page.getByRole("status").innerText()).includes("configuration"),
  );
  assert.ok(
    (await page.locator(".contact-verification__status").innerText()).includes(
      "studio needs to fix",
    ),
  );
  assert.equal(requests.length, 2);
  assert.equal(await page.getByLabel("Full name").inputValue(), "Ada Exemple");
  checks.push(
    "Server configuration failure is not disguised by a new green widget: notice retained, submit blocked until reload/configuration fix, direct email available",
  );
  assert.deepEqual(errors, []);
  fs.mkdirSync("../docs/validation-i18n-services", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-i18n-services/captcha-ui.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        errors,
        scope: "Mocked provider/API, no real token or email",
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${checks.length} CAPTCHA recovery/bilingual UI groups`);
} finally {
  await browser.close();
}

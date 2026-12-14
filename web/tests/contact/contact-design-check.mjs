import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const out = "../docs/validation-contact-covers";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  checks = [],
  views = [];
let failScript = false;
page.on("pageerror", (e) => errors.push(e.message));
await page.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
  failScript
    ? route.abort()
    : route.fulfill({
        contentType: "application/javascript",
        body: `window.turnstile={render:function(el,o){window.captchaOptions=o;el.innerHTML='<div style="border:1px solid #61583e;border-radius:5px;padding:12px;color:#c9c0a9;font-size:11px">Vérification anti-spam · test isolé</div>';setTimeout(function(){o.callback('fixture-token')},0);return 'fixture-widget'},remove:function(){},reset:function(){window.captchaOptions.callback('renewed-token')}}`,
      }),
);
try {
  for (const width of [1376, 1024, 820, 540, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(
      "http://127.0.0.1:5174/tests/visual/index.html?view=detail-contact",
      { waitUntil: "networkidle" },
    );
    await page.getByRole("button", { name: "Envoyer le message" }).waitFor();
    assert.ok(
      await page
        .getByRole("button", { name: "Envoyer le message" })
        .isEnabled(),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow ${width}`,
    );
    const key = await page.evaluate(() => window.captchaOptions.sitekey);
    assert.equal(
      key,
      "fixture-only-runtime-site-key",
      "The server prop works without a compiled NEXT_PUBLIC key",
    );
    const org = await page.getByLabel("Organisation").boundingBox(),
      type = await page.getByLabel("Type de demande").boundingBox();
    const name = await page.getByLabel("Nom complet").boundingBox(),
      email = await page.getByLabel("Adresse e-mail").boundingBox();
    if (width > 540) {
      assert.ok(
        Math.abs(org.y - type.y) < 2,
        "Paired controls aligned despite optional label",
      );
      assert.ok(Math.abs(name.y - email.y) < 2, "Name/email aligned");
    } else {
      assert.ok(type.y > org.y && email.y > name.y);
      assert.equal(
        await page
          .getByLabel("Adresse e-mail")
          .evaluate((el) => getComputedStyle(el).fontSize),
        "16px",
      );
    }
    const slotWidth = await page
      .locator(".turnstile-slot")
      .evaluate((el) => el.clientWidth);
    assert.equal(
      await page.evaluate(() => window.captchaOptions.size),
      slotWidth < 300 ? "compact" : "flexible",
    );
    await page.getByLabel("Type de demande").focus();
    assert.equal(
      await page
        .getByLabel("Type de demande")
        .evaluate((el) => getComputedStyle(el).outlineStyle),
      "solid",
    );
    await page.locator("body").click({ position: { x: 2, y: 2 } });
    if ([1376, 390].includes(width))
      await page.screenshot({
        path: `${out}/contact-${width}.png`,
        fullPage: true,
        animations: "disabled",
      });
    views.push({
      width,
      status: "PASS",
      captchaSize: slotWidth < 300 ? "compact" : "flexible",
    });
  }
  checks.push(
    "6 responsive sizes 320–1376px: no overflow, aligned paired fields, readable mobile inputs, visible select focus, compact/flexible widget",
  );
  await page.goto(
    "http://127.0.0.1:5174/tests/visual/index.html?view=detail-contact-unconfigured",
    { waitUntil: "networkidle" },
  );
  assert.ok(
    await page.getByRole("button", { name: "Envoyer le message" }).isDisabled(),
  );
  assert.equal(
    await page
      .getByRole("link", { name: "lestudioviral@gmail.com ↗" })
      .getAttribute("href"),
    "mailto:lestudioviral@gmail.com",
  );
  checks.push(
    "No public key: no anti-spam bypass; disabled send and direct email fallback",
  );
  failScript = true;
  await page.goto(
    "http://127.0.0.1:5174/tests/visual/index.html?view=detail-contact",
    { waitUntil: "networkidle" },
  );
  await page
    .getByRole("button", { name: "Réessayer la vérification" })
    .waitFor();
  assert.ok(
    await page.getByRole("button", { name: "Envoyer le message" }).isDisabled(),
  );
  await page.getByLabel("Nom complet").fill("Ada Exemple");
  failScript = false;
  await page.getByRole("button", { name: "Réessayer la vérification" }).click();
  await page.waitForFunction(
    () => !document.querySelector('button[type="submit"]').disabled,
  );
  assert.equal(
    await page.getByLabel("Nom complet").inputValue(),
    "Ada Exemple",
  );
  checks.push(
    "Blocked provider script: explicit error, disabled submit, working retry, preserved inputs",
  );
  await page.evaluate(() => window.captchaOptions["expired-callback"]());
  assert.ok(
    await page.getByRole("button", { name: "Envoyer le message" }).isDisabled(),
  );
  await page.getByRole("button", { name: "Réessayer la vérification" }).click();
  await page.waitForFunction(
    () => !document.querySelector('button[type="submit"]').disabled,
  );
  assert.equal(
    await page.getByLabel("Nom complet").inputValue(),
    "Ada Exemple",
  );
  checks.push(
    "Expired challenge blocks send; remount/reverification recovers without losing inputs",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/contact-design.json`,
    JSON.stringify(
      {
        status: "PASS",
        scope: "UI fixtures, mocked Turnstile; no real message",
        views,
        checks,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: 6 responsive contact views + runtime key, fail-closed and script recovery checks",
  );
} finally {
  await browser.close();
}

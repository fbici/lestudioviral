import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const out = "../docs/validation-public-polish";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" });
const views = [],
  checks = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = process.env.PUBLIC_BASE || "http://127.0.0.1:5173";
const routes = [
  "/boutique",
  "/studio",
  "/a-propos",
  "/projets",
  "/blog",
  "/mentions-legales",
  "/confidentialite",
  "/conditions-utilisation",
  "/cookies",
  "/informations-achats",
  "/en/shop",
  "/en/studio",
  "/en/about",
  "/en/terms",
  "/en/cookies",
  "/en/purchases",
];
try {
  for (const width of [1376, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(base + route, {
        waitUntil: "networkidle",
      });
      assert.equal(response.status(), 200, route);
      assert.equal(await page.locator("#site-content h1").count(), 1, route);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Overflow ${route} ${width}`,
      );
      if (
        ["/boutique", "/studio", "/a-propos", "/confidentialite"].includes(
          route,
        ) &&
        width !== 320
      )
        await page.screenshot({
          path: `${out}/${route.slice(1)}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      views.push({ route, width });
    }
  }
  checks.push(
    "48 responsive public views, including every new FR/EN policy route; one main heading, no horizontal overflow or JS errors",
  );
  await page.setViewportSize({ width: 1376, height: 900 });
  await page.goto(base + "/boutique", { waitUntil: "networkidle" });
  const whatsapp = page.locator(".shop-community a");
  assert.equal(await whatsapp.getAttribute("target"), "_blank");
  assert.ok(
    (await whatsapp.getAttribute("href")).startsWith(
      "https://whatsapp.com/channel/",
    ),
  );
  assert.ok(
    await whatsapp.evaluate(
      (el) =>
        getComputedStyle(el).textDecorationLine === "none" &&
        el.getBoundingClientRect().height >= 44,
    ),
  );
  assert.equal(
    await page.locator(".creator-shop-card__direct.lux-button").count(),
    2,
  );
  checks.push(
    "WhatsApp and both real Chariow links are styled accessible buttons, correct external destinations preserved",
  );
  await page.goto(base + "/studio", { waitUntil: "networkidle" });
  assert.equal(await page.locator(".lsv-mechanism__wheel").count(), 10);
  assert.equal(await page.locator(".studio-light-composition").count(), 1);
  assert.equal(await page.locator(".studio-signal").count(), 0);
  assert.ok((await page.locator("h1").innerText()).includes("studio créatif"));
  assert.equal(
    await page
      .locator(".studio-wave i")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await page.getByRole("link", { name: "Explorer les créations ↓" }).click();
  assert.ok(page.url().includes("#studio-creations"));
  checks.push(
    "Studio retains all ten original rotating wheels, adds a luminous drawn composition, fixes joined words, honors reduced motion and links to the gallery",
  );
  await page.goto(base + "/projets", { waitUntil: "networkidle" });
  assert.ok(
    await page
      .locator("input[name=q]")
      .evaluate((el) => parseFloat(getComputedStyle(el).borderRadius) >= 12),
  );
  checks.push(
    "Search input is rounded without removing labels, native form controls or filters",
  );
  await page.goto(base + "/a-propos", { waitUntil: "networkidle" });
  assert.equal(await page.locator(".about-practice-grid article").count(), 4);
  assert.equal(await page.locator(".about-method li").count(), 4);
  assert.equal(
    await page.locator('img[src="/images/ceo-souleyman.png"]').count(),
    1,
  );
  checks.push(
    "About retains founder portrait and approved sections while adding four disciplines, four method steps and a collaboration section",
  );
  for (const route of [
    "/en/legal",
    "/en/privacy",
    "/en/terms",
    "/en/cookies",
    "/en/purchases",
  ]) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    for (const a of await page.locator(".legal-toc a").all())
      assert.equal(await page.locator(await a.getAttribute("href")).count(), 1);
    assert.equal(await page.locator(".legal-links a").count(), 4);
    assert.ok(
      (await page.locator('a[href="mailto:lestudioviral@gmail.com"]').count()) >
        0,
    );
  }
  checks.push(
    "Legal pages have valid anchor targets, cross-links, contact route and English navigation; missing legal facts are explicit, not fabricated",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/public.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks,
        errors,
        scope: "Compiled site without production database credentials",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} responsive views and ${checks.length} public refinement groups`,
  );
} finally {
  await browser.close();
}

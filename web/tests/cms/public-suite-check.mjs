import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1376, height: 900 } });
const errors = [],
  report = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = process.env.PUBLIC_BASE || "http://127.0.0.1:5173";
const output = "../docs/validation-cms";
fs.mkdirSync(output, { recursive: true });
let reference;
const routes = [
  "/",
  "/contact",
  "/boutique",
  "/a-propos",
  "/expertises",
  "/mentions-legales",
  "/confidentialite",
  "/projets",
  "/produits",
  "/studio",
  "/blog",
  "/en",
  "/en/projects",
  "/en/blog",
];
for (const width of (process.env.WIDTHS || "1376,390").split(",").map(Number)) {
  await page.setViewportSize({ width, height: 900 });
  for (const route of routes) {
    const response = await page.goto(base + route, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await page.locator("h1").first().waitFor();
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    assert.equal(response.status(), 200, route);
    assert.ok(size.scroll <= size.width, `Overflow ${route} ${width}`);
    const links = await page.locator(".site-nav a").evaluateAll((nodes) =>
      nodes.map((n) => ({
        text: n.textContent,
        href: n.getAttribute("href"),
      })),
    );
    if (!route.startsWith("/en")) {
      reference ??= links;
      assert.deepEqual(links, reference, `Shared header ${route}`);
    }
    const logo = await page.locator(".brand__crest").getAttribute("src");
    assert.equal(logo, "/brand/lsv-crest.jpg");
    report.push({ route, status: response.status(), ...size });
    console.log(route, width, size);
    if (
      process.env.SCREENSHOTS !== "0" &&
      ["/", "/contact", "/a-propos", "/boutique"].includes(route)
    ) {
      await page.locator('img[loading="lazy"]').evaluateAll(async (images) => {
        await Promise.all(
          images.map(async (img) => {
            img.loading = "eager";
            await img.decode().catch(() => {});
          }),
        );
      });
      await page.screenshot({
        path: `${output}/${route === "/" ? "accueil" : route.slice(1)}-${width === 1376 ? "desktop" : "mobile"}.png`,
        fullPage: true,
        animations: "disabled",
      });
    }
  }
}
await page.goto(base + "/", { waitUntil: "domcontentloaded" });
assert.equal(await page.locator(".lsv-mechanism__wheel").count(), 10);
const wheel = page.locator(".lsv-mechanism__wheel").first();
const before = await wheel.evaluate((node) => getComputedStyle(node).transform);
await page.waitForTimeout(400);
const after = await wheel.evaluate((node) => getComputedStyle(node).transform);
assert.notEqual(before, after, "Gear rotation changes its matrix");
await page.emulateMedia({ reducedMotion: "reduce" });
assert.equal(
  await wheel.evaluate((node) => getComputedStyle(node).animationName),
  "none",
);
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole("button", { name: "Ouvrir le menu" }).click();
assert.equal(await page.locator("#mobile-site-navigation a").count(), 9);
await page
  .locator("#mobile-site-navigation")
  .getByRole("link", { name: "Journal" })
  .click();
await page.waitForURL("**/blog");
assert.equal(await page.locator("#mobile-site-navigation").count(), 0);
const missing = await page.goto(base + "/page-absente-validation", {
  waitUntil: "domcontentloaded",
});
assert.equal(missing.status(), 404);
await page
  .getByRole("heading", { name: "Cette page s’est perdue dans le vide." })
  .waitFor();
for (const resource of [
  "catalog",
  "blog",
  "workspace?resource=users",
  "messages",
  "media",
  "services",
  "site-content?key=home&locale=fr",
]) {
  const response = await page.request.get(`${base}/api/admin/${resource}`);
  assert.equal(response.status(), 401, `Private API ${resource}`);
}
await page.goto(base + "/bureau-prive-lsv-7c2a91e4f683b6d0", {
  waitUntil: "domcontentloaded",
});
assert.ok(page.url().endsWith("/login"));
assert.equal(await page.locator(".site-header--global").count(), 0);
if (process.env.SCREENSHOTS !== "0")
  await page.screenshot({
    path: `${output}/login-mobile.png`,
    fullPage: true,
    animations: "disabled",
  });
assert.equal(errors.length, 0, JSON.stringify(errors));
fs.writeFileSync(
  `${output}/public-check.json`,
  JSON.stringify(
    {
      report,
      errors,
      checks: [
        "shared FR header",
        "existing logo",
        "10 rotating wheels",
        "rotation matrix changes",
        "reduced motion",
        "mobile menu navigation and dismissal",
        "404",
        "7 unauthenticated API endpoints return 401",
        "protected page redirects to login",
      ],
    },
    null,
    2,
  ),
);
console.log(
  `PASS: ${report.length} public viewports + navigation, motion and authentication checks.`,
);
await browser.close();

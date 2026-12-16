import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const out = "../docs/validation-i18n-services";
fs.mkdirSync(out, { recursive: true });
const pairs = [
  ["/", "/en"],
  ["/expertises", "/en/expertise"],
  ["/projets", "/en/projects"],
  ["/a-propos", "/en/about"],
  ["/studio", "/en/studio"],
  ["/boutique", "/en/shop"],
  ["/produits?boutique=lsv", "/en/products?boutique=lsv"],
  ["/blog", "/en/blog"],
  ["/contact", "/en/contact"],
  ["/mentions-legales", "/en/legal"],
  ["/confidentialite", "/en/privacy"],
];
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
// Language/layout validation must not wait for a real third-party challenge.
// CAPTCHA security and lifecycle have dedicated tests; no valid token issued here.
await page.route("https://challenges.cloudflare.com/turnstile/**", (route) =>
  route.fulfill({
    contentType: "application/javascript",
    body: "window.turnstile={render:()=>'locale-layout-only',remove:()=>{},reset:()=>{}};",
  }),
);
const errors = [],
  views = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = process.env.PUBLIC_BASE || "http://127.0.0.1:5173";
try {
  for (const width of [1376, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [fr, en] of pairs) {
      let reference;
      for (const route of [fr, en]) {
        const response = await page.goto(base + route, {
          waitUntil: "networkidle",
        });
        assert.equal(response.status(), 200, route);
        await page.waitForFunction(
          (lang) => document.documentElement.lang === lang,
          route === en ? "en" : "fr",
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `Overflow ${route} at ${width}`,
        );
        const structure = await page
          .locator("#site-content > main")
          .evaluate((el) => ({
            className: el.className,
            sections: [...el.querySelectorAll("section")].map(
              (s) => s.className,
            ),
          }));
        if (route === fr) reference = structure;
        else
          assert.deepEqual(
            structure,
            reference,
            `Same page template ${fr}/${en}`,
          );
        const other = await page.locator(".header-locale").getAttribute("href");
        assert.equal(
          other,
          route === en ? fr : en,
          `Equivalent language route ${route}`,
        );
        if (route === en) {
          const hrefs = await page
            .locator(
              "#site-content a[href], .site-nav a[href], .global-footer a[href], .header-contact",
            )
            .evaluateAll((els) =>
              els.map((el) => el.getAttribute("href")).filter(Boolean),
            );
          assert.deepEqual(
            hrefs.filter(
              (h) =>
                h.startsWith("/") &&
                !h.startsWith("/en") &&
                !h.startsWith("/api/") &&
                !h.startsWith("/images/") &&
                !h.startsWith("/brand/"),
            ),
            [],
            `No French page links on ${route}`,
          );
          const content = await page.locator("#site-content").innerText();
          assert.ok(
            !/Aucun article|Nous fusionnons|Notre mission|Créer\. Apprendre|Vérification anti-spam|Données personnelles|Les boutiques|Nos valeurs|Votre prochaine|L’innovation/.test(
              content,
            ),
            `French fallback leaked on ${route}: ${content.slice(0, 180)}`,
          );
          assert.ok(!(await page.title()).includes("Abidjan"));
        }
        if (["/", "/en", "/en/contact"].includes(route))
          await page.screenshot({
            path: `${out}/${route === "/" ? "home-fr" : route === "/en" ? "home-en" : "contact-en"}-${width}.png`,
            fullPage: true,
            animations: "disabled",
          });
        views.push({
          route,
          width,
          status: response.status(),
          template: structure.className,
        });
      }
    }
  }
  checks.push(
    "44 responsive routes: same FR/EN template/section structure, no overflow, correct headings/locale, local navigation stays in selected language",
  );
  await page.setViewportSize({ width: 1376, height: 900 });
  await page.goto(base + "/contact?source=validation", {
    waitUntil: "networkidle",
  });
  assert.equal(
    await page.locator(".header-locale").getAttribute("href"),
    "/en/contact?source=validation",
  );
  await page.locator(".header-locale").click();
  await page.waitForURL("**/en/contact?source=validation");
  await page
    .getByRole("heading", { name: "Let’s create what’s next." })
    .waitFor();
  await page.locator(".header-locale").click();
  await page.waitForURL("**/contact?source=validation");
  await page.getByRole("heading", { name: "Créons la suite." }).waitFor();
  checks.push(
    "FR/EN switch uses corresponding current page and preserves query parameters, including client-side navigation",
  );
  await page.goto(base + "/en", { waitUntil: "networkidle" });
  assert.equal(await page.locator(".lsv-mechanism__wheel").count(), 10);
  assert.equal(
    await page.locator(".brand__crest").getAttribute("src"),
    "/brand/lsv-crest.jpg",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu" }).click();
  assert.equal(await page.locator("#mobile-site-navigation a").count(), 9);
  await page
    .locator("#mobile-site-navigation")
    .getByRole("link", { name: "Expertise", exact: false })
    .click();
  await page.waitForURL("**/en/expertise");
  await page.getByRole("heading", { name: "Our Expertise" }).waitFor();
  checks.push(
    "English homepage retains original mechanism/10 wheels/logo, English mobile menu and working English expertise route",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/languages.json`,
    JSON.stringify(
      {
        status: "PASS",
        scope: "Built site without live CMS credentials",
        views,
        checks,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} bilingual public views + language-switch/mobile/template checks`,
  );
} finally {
  await browser.close();
}

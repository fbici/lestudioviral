import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" }),
  errors = [],
  views = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5173",
  out = "../docs/validation-mobile-technologies";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [320, 390, 430, 820])
    for (const locale of ["fr", "en"]) {
      await page.setViewportSize({ width, height: 844 });
      const path = locale === "en" ? "/en/projects" : "/projets";
      await page.goto(base + path, { waitUntil: "networkidle" });
      const contact = page.locator(".header-contact");
      assert.ok(
        await contact.evaluate((n) => {
          const box = n.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(n);
          const text = range.getBoundingClientRect();
          return (
            text.left >= box.left &&
            text.right <= box.right &&
            text.top >= box.top &&
            text.bottom <= box.bottom
          );
        }),
        "Contact label stays inside the gold button",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const filter = page.locator(".project-filters"),
        details = filter.locator("details");
      if (width <= 760) {
        assert.equal(await details.getAttribute("open"), null);
        assert.ok((await filter.boundingBox()).height < 230);
        await details.locator("summary").click();
        await page.locator("#project-technology").waitFor({ state: "visible" });
        await details.locator("summary").click();
      } else assert.notEqual(await details.getAttribute("open"), null);
      await page
        .getByRole("button", {
          name: locale === "en" ? "Open menu" : "Ouvrir le menu",
          exact: true,
        })
        .click();
      const drawer = page.locator("dialog.mobile-site-drawer");
      await drawer.waitFor({ state: "visible" });
      assert.equal(await page.locator("#mobile-site-navigation a").count(), 9);
      const box = await drawer.boundingBox();
      assert.ok(Math.abs(box.width - Math.min(width / 2, 390)) < 1);
      assert.ok(Math.abs(box.x + box.width - width) < 1);
      assert.equal(
        await page.evaluate(() => document.body.style.overflow),
        "hidden",
      );
      await page.keyboard.press("Shift+Tab");
      assert.ok(
        await drawer.evaluate((n) => n.contains(document.activeElement)),
        "Native dialog traps keyboard focus",
      );
      if (width === 390)
        await page.screenshot({ path: `${out}/drawer-${locale}.png` });
      await page.mouse.click(10, 300);
      await drawer.waitFor({ state: "detached" });
      assert.notEqual(
        await page.evaluate(() => document.body.style.overflow),
        "hidden",
      );
      assert.ok(
        await page
          .locator(".mobile-menu-button")
          .evaluate((n) => document.activeElement === n),
      );
      await page.locator(".mobile-menu-button").click();
      await page.keyboard.press("Escape");
      await drawer.waitFor({ state: "detached" });
      if (width === 390)
        await page.screenshot({
          path: `${out}/filters-${locale}.png`,
          fullPage: true,
        });
      views.push({ width, locale });
    }
  // Native GET form submits selected state, and reset clears it after a client navigation.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    base + "/projets?type=project&progress=completed&year=2026&q=Test",
    { waitUntil: "networkidle" },
  );
  const form = page.locator(".project-filters");
  assert.ok((await form.innerText()).includes("3"));
  await form.locator("summary").click();
  assert.equal(await form.locator("[name=type]").inputValue(), "project");
  assert.equal(await form.locator("[name=year]").inputValue(), "2026");
  await form.locator("[name=q]").fill("Recherche mobile");
  await Promise.all([
    page.waitForURL((u) => u.searchParams.get("q") === "Recherche mobile"),
    form
      .getByRole("button", { name: "Appliquer les filtres", exact: true })
      .click(),
  ]);
  assert.equal(new URL(page.url()).searchParams.get("progress"), "completed");
  await form.getByRole("link", { name: "Réinitialiser", exact: true }).click();
  await page.waitForURL(base + "/projets");
  await page.waitForFunction(
    () =>
      document.querySelector(".project-filters input[name=q]")?.value === "",
  );
  assert.equal(
    await page.locator(".project-filters select[name=type]").inputValue(),
    "",
  );
  // Navigation and desktop layout are unaffected.
  await page.locator(".mobile-menu-button").click();
  await Promise.all([
    page.waitForURL(base + "/blog"),
    page
      .locator("#mobile-site-navigation")
      .getByRole("link", { name: "Journal", exact: true })
      .click(),
  ]);
  assert.equal(await page.locator("dialog.mobile-site-drawer").count(), 0);
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(base + "/en/projects", { waitUntil: "networkidle" });
  assert.ok(await page.locator(".site-nav").isVisible());
  assert.notEqual(
    await page.locator(".project-filters details").getAttribute("open"),
    null,
  );
  for (const locale of ["fr", "en"])
    for (const width of [390, 1376]) {
      await page.setViewportSize({ width, height: 950 });
      const studio = locale === "en" ? "/en/studio" : "/studio";
      await page.goto(base + studio, { waitUntil: "networkidle" });
      const link = page.getByRole("link", {
        name: locale === "en" ? "Motivational videos" : "Vidéos de motivation",
        exact: true,
      });
      await Promise.all([
        page.waitForURL(base + studio + "?type=motivation"),
        link.click(),
      ]);
      await page
        .getByRole("link", {
          name:
            locale === "en" ? "Motivational videos" : "Vidéos de motivation",
          exact: true,
        })
        .waitFor();
      assert.equal(
        await page
          .getByRole("link", {
            name:
              locale === "en" ? "Motivational videos" : "Vidéos de motivation",
            exact: true,
          })
          .getAttribute("aria-current"),
        "page",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 390)
        await page.screenshot({
          path: `${out}/motivation-${locale}.png`,
          fullPage: true,
        });
      await page
        .getByRole("link", {
          name: locale === "en" ? "All" : "Tout",
          exact: true,
        })
        .click();
      await page.waitForURL(base + studio);
    }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/compiled-mobile.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks: [
          "Contact text containment, half-width right modal drawer, click outside/Escape/link close, focus restoration/trap and scroll lock",
          "Compact mobile filters, desktop expanded, GET values retained and reset clears all fields; FR/EN",
        ],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: actual compiled public site — 8 mobile/tablet FR/EN layouts, Contact, accessible half-width drawer and compact functional GET filters",
  );
} finally {
  await browser.close();
}

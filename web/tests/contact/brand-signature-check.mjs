import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" }),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const out = "../docs/validation-admin-profile-catalog";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1568, 1376, 1024, 820, 390, 320])
    for (const path of ["/", "/en"]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto("http://127.0.0.1:5173" + path, {
        waitUntil: "networkidle",
      });
      const header = page.locator(".site-header--global");
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await header.locator(".brand__crest").getAttribute("src"),
        "/brand/lsv-crest.jpg",
      );
      assert.equal(
        await header.locator(".brand__signature-top").innerText(),
        "Le Studio",
      );
      assert.equal(
        await header.locator(".brand__signature-main").innerText(),
        "Viral",
      );
      assert.match(
        await header
          .locator(".brand__signature-main")
          .evaluate((n) => getComputedStyle(n).fontFamily),
        /Cormorant/,
      );
      assert.ok(
        await header.locator(".brand__name--signature").evaluate((n) => {
          const box = n.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(n);
          const text = range.getBoundingClientRect();
          return text.left >= box.left - 1 && text.right <= box.right + 1;
        }),
      );
      const brand = await header.locator(".brand").boundingBox(),
        contact = await header.locator(".header-contact").boundingBox();
      assert.ok(brand.x + brand.width < contact.x);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 1568 || width === 390)
        await header.screenshot({
          path: `${out}/brand-${path === "/en" ? "en" : "fr"}-${width}.png`,
        });
    }
  // Protect newly added routes without a real admin session in the compiled Worker.
  for (const route of ["/api/admin/profile", "/api/admin/catalog/stats"]) {
    const r = await page.request.get("http://127.0.0.1:5173" + route);
    assert.equal(r.status(), 401);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: compiled elegant wordmark FR/EN at 6 widths, original crest retained, no clipping or overlap; new private APIs reject anonymous requests",
  );
} finally {
  await browser.close();
}

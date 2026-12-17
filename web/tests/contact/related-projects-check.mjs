import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch(),
  page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  views = [];
page.on("pageerror", (e) => errors.push(e.message));
const out = "../docs/validation-related-projects";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1376, 820, 390, 320])
    for (const locale of ["fr", "en"]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto(
        `http://127.0.0.1:5174/tests/visual/index.html?view=detail-communication-live-${locale}`,
        { waitUntil: "networkidle" },
      );
      const section = page.locator(".case-related"),
        cards = section.locator(".case-related-card");
      assert.equal(await cards.count(), 3);
      assert.equal(
        await section
          .locator(".case-related__grid")
          .evaluate(
            (n) => getComputedStyle(n).gridTemplateColumns.split(" ").length,
          ),
        width > 900 ? 3 : width > 600 ? 2 : 1,
      );
      assert.equal(
        await section.locator(".case-related-placeholder").count(),
        1,
      );
      for (const card of await cards.all()) {
        assert.equal(
          await card.evaluate((n) => getComputedStyle(n).textDecorationLine),
          "none",
        );
        assert.equal(
          await card
            .locator("h3")
            .evaluate((n) => getComputedStyle(n).textDecorationLine),
          "none",
        );
        assert.ok(
          (await card.getAttribute("href")).startsWith(
            locale === "en" ? "/en/projects/" : "/projets/",
          ),
        );
        assert.ok((await card.locator("h3").innerText()).length > 20);
        assert.equal(
          await card.locator(".case-related-card__footer").count(),
          1,
        );
      }
      for (const image of await section.locator("img").all())
        assert.ok(
          await image.evaluate(async (n) => {
            await n.decode();
            return n.naturalWidth > 0;
          }),
        );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 1376) {
        const boxes = await cards.evaluateAll((ns) =>
          ns.map((n) => n.getBoundingClientRect().toJSON()),
        );
        assert.ok(
          Math.max(...boxes.map((b) => b.height)) -
            Math.min(...boxes.map((b) => b.height)) <
            1,
        );
        const footers = await section
          .locator(".case-related-card__footer")
          .evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect().bottom));
        assert.ok(Math.max(...footers) - Math.min(...footers) < 1);
      }
      if (locale === "en")
        assert.equal(
          await section.locator(".content-language-note").count(),
          3,
        );
      await cards.first().focus();
      assert.equal(
        await cards.first().evaluate((n) => getComputedStyle(n).outlineStyle),
        "solid",
      );
      if ([1376, 390].includes(width))
        await section.screenshot({
          path: `${out}/related-${locale}-${width}.png`,
        });
      views.push({ width, locale });
    }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/result.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks: [
          "3 editorial cards with long titles, no default underline, real covers and missing-image fallback",
          "FR/EN routes and French-content note, equal-height cards/aligned CTA, keyboard focus and no overflow",
        ],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: related projects — 8 responsive FR/EN views, polished cards, links, images, equal heights and keyboard focus",
  );
} finally {
  await browser.close();
}

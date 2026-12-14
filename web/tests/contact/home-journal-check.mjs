import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const out = "../docs/validation-home-journal";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [],
  views = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const width of [1376, 1024, 820, 540, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const count of [0, 1, 2, 3]) {
      for (const cover of [false, true]) {
        const view = `detail-home-journal-${count}-${cover ? "cover" : "empty"}`;
        await page.goto(
          `http://127.0.0.1:5174/tests/visual/index.html?view=${view}`,
          { waitUntil: "networkidle" },
        );
        await page.locator("main").waitFor();
        const cards = page.locator(".home-journal .journal-card");
        assert.equal(await cards.count(), count);
        assert.equal(
          await page.locator(".home-journal").count(),
          count ? 1 : 0,
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${view} at ${width}: overflow`,
        );
        if (!count) {
          views.push({ width, count, cover });
          continue;
        }
        assert.equal(await page.locator(".home-journal h3").count(), count);
        assert.equal(await page.locator(".home-journal h2").count(), 1);
        const first = cards.first(),
          box = await first.boundingBox();
        const grid = await page.locator(".home-journal__grid").boundingBox();
        if (count !== 2 || width <= 960)
          assert.ok(
            Math.abs(box.width - grid.width) < 2,
            "Single/lead card fills available width",
          );
        else
          assert.ok(
            box.width > grid.width * 0.45 && box.width < grid.width * 0.51,
          );
        for (let i = 0; i < count; i++) {
          const card = cards.nth(i);
          assert.equal(
            await card.getAttribute("href"),
            `/blog/home-fixture-${i}`,
          );
          const text = await card.locator(".journal-card__copy").boundingBox();
          const image = await card
            .locator(".journal-card__visual")
            .boundingBox();
          assert.ok(
            image.width > 60 && image.height > 60,
            "Visible cover or intentional fallback",
          );
          if (width > 540)
            assert.ok(
              image.x >= text.x + text.width - 2,
              "Desktop visual to right",
            );
          else assert.ok(image.y < text.y, "Mobile visual above text");
          assert.equal(
            await card.evaluate(
              (el) => getComputedStyle(el).textDecorationLine,
            ),
            "none",
          );
          assert.equal(
            await card
              .locator("h3")
              .evaluate((el) => getComputedStyle(el).textDecorationLine),
            "none",
          );
          if (cover)
            assert.ok(
              await card.locator("img").evaluate(async (img) => {
                img.loading = "eager";
                await img.decode();
                return img.naturalWidth > 0;
              }),
            );
          else
            assert.equal(
              await card.locator(".journal-card__visual--empty").count(),
              1,
            );
        }
        // Keyboard access retains an explicit focus outline, unlike a mouse-only card.
        await first.focus();
        assert.ok(
          await first.evaluate(
            (el) => getComputedStyle(el).outlineStyle !== "none",
          ),
        );
        await page.locator("body").click({ position: { x: 2, y: 2 } });
        if (
          [1376, 390].includes(width) &&
          (count === 1 || (count === 3 && cover))
        )
          await page.screenshot({
            path: `${out}/${view}-${width}.png`,
            fullPage: true,
            animations: "disabled",
          });
        views.push({ width, count, cover });
      }
    }
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/report.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks: [
          "48 responsive cases: zero/one/two/three posts, covers/no covers",
          "No horizontal overflow at 320–1376px",
          "Single/lead card fills row; balanced two-card layout",
          "Visible right-hand desktop covers; stacked mobile covers; designed fallback",
          "No underlined card content; h2/h3 hierarchy; keyboard focus; correct article links",
          "No browser runtime errors",
        ],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(`PASS: ${views.length} responsive homepage journal cases`);
} finally {
  await browser.close();
}

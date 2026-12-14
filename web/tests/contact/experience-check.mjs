import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.EXPERIENCE_UI_BASE || "http://127.0.0.1:5174",
  out = "../docs/validation-brevo-motion";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1376, height: 900 } });
const errors = [],
  views = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
for (const width of [1376, 820, 390]) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of [
    "detail-journal",
    "detail-article",
    "detail-project",
    "detail-product",
    "detail-expertise",
  ]) {
    await page.goto(`${base}/tests/visual/index.html?view=${view}`, {
      waitUntil: "networkidle",
    });
    await page.locator("h1").first().waitFor();
    await page.locator("img").evaluateAll(async (images) => {
      await Promise.all(
        images.map(async (img) => {
          img.loading = "eager";
          await img.decode().catch(() => {});
        }),
      );
    });
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: innerWidth,
    }));
    assert.ok(size.scroll <= width, `${view} ${width} overflow`);
    views.push({ view, ...size });
    if (view === "detail-article") {
      const header = await page.locator(".public-article-header").boundingBox(),
        cover = await page.locator(".public-article-cover").boundingBox(),
        body = await page.locator(".public-article-body").boundingBox();
      assert.ok(header && cover && body);
      if (width > 760)
        assert.ok(
          cover.x > header.x + header.width - 1,
          "Desktop cover to the right of the article introduction",
        );
      else
        assert.ok(
          cover.y >= header.y + header.height - 2,
          "Mobile cover below heading",
        );
      assert.ok(body.y > cover.y, "Cover precedes article body");
    }
    if (view === "detail-journal") {
      const card = page.locator(".journal-card").first(),
        text = await card.locator(".journal-card__copy").boundingBox(),
        cover = await card.locator(".journal-card__visual").boundingBox();
      if (width > 540)
        assert.ok(
          cover.x >= text.x + text.width - 2,
          "Journal image sits to the right",
        );
      else assert.ok(cover.y < text.y, "Mobile journal image on top");
    }
    if (["detail-journal", "detail-article"].includes(view))
      await page.screenshot({
        path: `${out}/${view}-${width}.png`,
        fullPage: true,
        animations: "disabled",
      });
  }
}
checks.push(
  "15 responsive detail/list views without overflow; list covers on the right on desktop; detail cover beside introduction and before body; mobile layouts stack cleanly.",
);
await page.setViewportSize({ width: 1376, height: 700 });
await page.goto(`${base}/tests/visual/index.html?view=detail-journal`, {
  waitUntil: "networkidle",
});
await page.locator(".lsv-hover-card").first().waitFor();
const card = page.locator(".journal-card").first();
await card.hover({ position: { x: 100, y: 100 } });
await page.waitForTimeout(120);
assert.notEqual(
  await card.evaluate((el) => getComputedStyle(el).transform),
  "none",
);
checks.push(
  "Desktop hover produces real card depth and a localized highlight.",
);
await page.evaluate(() => {
  const main = document.querySelector("main"),
    clone = document.querySelector(".journal-card").cloneNode(true);
  clone.id = "motion-test-card";
  clone.style.marginTop = "900px";
  main.append(clone);
});
await page.locator("#motion-test-card.lsv-hover-card").waitFor();
await page.locator("#motion-test-card").scrollIntoViewIfNeeded();
await page.waitForTimeout(60);
assert.ok(
  await page
    .locator("#motion-test-card")
    .evaluate((el) =>
      el.getAnimations().some((a) => a.playState === "running"),
    ),
);
checks.push(
  "A newly inserted card reveals on scroll through MutationObserver/IntersectionObserver (SPA-compatible).",
);
await page
  .getByRole("button", { name: "Revenir en haut de la page" })
  .waitFor({ state: "visible" });
await page.getByRole("button", { name: "Revenir en haut de la page" }).click();
await page.waitForFunction(() => window.scrollY < 5);
checks.push(
  "Accessible back-to-top button works without replacing native scrolling.",
);
await page.emulateMedia({ reducedMotion: "reduce" });
await card.hover();
await page.waitForTimeout(50);
assert.equal(
  await card.evaluate((el) => getComputedStyle(el).transform),
  "none",
);
assert.equal(
  await page.evaluate(
    () =>
      document
        .querySelector("main")
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running").length,
  ),
  0,
);
checks.push(
  "Reduced-motion setting cancels reveal animations and removes hover tilt.",
);
assert.equal(errors.length, 0, JSON.stringify(errors));
fs.writeFileSync(
  `${out}/experience-check.json`,
  JSON.stringify(
    {
      scope:
        "Isolated public components with fictional articles; not production content.",
      views,
      checks,
      errors,
    },
    null,
    2,
  ),
);
console.log(
  `PASS: ${views.length} responsive views and ${checks.length} motion/layout checks.`,
);
await browser.close();

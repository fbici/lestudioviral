import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch(),
  p = await b.newPage({ reducedMotion: "reduce" }),
  errors = [],
  views = [];
p.on("pageerror", (e) => errors.push(e.message));
const out = "../docs/validation-project-communication";
fs.mkdirSync(out, { recursive: true });
try {
  const art = await p.request.get(
    "http://127.0.0.1:5173/images/project-mechanism-repair.jpg",
  );
  assert.equal(art.status(), 200);
  assert.match(art.headers()["content-type"], /image\/jpeg/);
  assert.ok((await art.body()).length > 10000);
  for (const width of [1376, 390])
    for (const route of [
      "/",
      "/en",
      "/projets",
      "/en/projects",
      "/projets/introuvable-recette",
      "/en/projects/missing-regression",
      "/projets/introuvable-recette/access",
      "/en/projects/missing-regression/access",
      "/page-absente-recette",
      "/en/missing-regression",
    ]) {
      await p.setViewportSize({ width, height: 950 });
      const response = await p.goto("http://127.0.0.1:5173" + route, {
        waitUntil: "networkidle",
      });
      const missing = /introuvable|missing|absente/.test(route);
      assert.equal(response.status(), missing ? 404 : 200, route);
      assert.equal(await p.locator("#site-content h1").count(), 1, route);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route}:${width}`,
      );
      if (missing) {
        assert.equal(
          await p.locator(".lux-not-found__code").innerText(),
          "404",
        );
        assert.ok(
          await p
            .locator(".lux-not-found__frame")
            .evaluate((n) =>
              getComputedStyle(n).backgroundImage.includes(
                "project-mechanism-repair.jpg",
              ),
            ),
        );
      }
      if (route === "/page-absente-recette")
        await p.screenshot({
          path: `${out}/compiled-404-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      views.push({ route, width, status: response.status() });
    }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/compiled.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        errors,
        scope:
          "Actual built site; empty local CMS configuration, no production publication data; populated project states covered separately by UI/page/SQL tests",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} compiled public/project/404 views and reference image served`,
  );
} finally {
  await b.close();
}

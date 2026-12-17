import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch(),
  p = await b.newPage({ reducedMotion: "reduce" }),
  errors = [],
  views = [];
p.on("pageerror", (e) => errors.push(e.message));
const out = "../docs/validation-studio-security",
  base = "http://127.0.0.1:5173",
  admin = "/bureau-prive-lsv-7c2a91e4f683b6d0";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1376, 390, 320])
    for (const route of [
      "/studio",
      "/en/studio",
      "/studio?type=video",
      "/studio?type=audio",
      "/en/studio?type=video",
    ]) {
      await p.setViewportSize({ width, height: 950 });
      const response = await p.goto(base + route, { waitUntil: "networkidle" });
      assert.equal(response.status(), 200);
      assert.equal(await p.locator("#site-content h1").count(), 1);
      assert.equal(await p.locator(".lsv-mechanism__wheel").count(), 10);
      assert.equal(await p.locator(".studio-signal").count(), 0);
      assert.equal(await p.locator(".studio-light-composition").count(), 1);
      assert.ok(
        await p
          .locator(".creative-hero__visual")
          .evaluate((n) => Number(getComputedStyle(n).opacity) >= 0.9),
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width !== 320 && route === "/studio")
        await p.screenshot({
          path: `${out}/compiled-studio-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      views.push({ width, route });
    }
  for (const route of [
    "/studio/missing-regression",
    "/en/studio/missing-regression",
  ])
    assert.equal(
      (await p.goto(base + route, { waitUntil: "networkidle" })).status(),
      404,
    );
  for (const route of [
    "/api/admin/catalog",
    "/api/admin/security",
    "/api/admin/session",
    "/api/admin/media",
  ])
    assert.equal((await p.request.get(base + route)).status(), 401, route);
  await p.goto(base + admin + "/security", { waitUntil: "networkidle" });
  assert.ok(p.url().endsWith(admin + "/login"));
  assert.equal(await p.locator("[name=password]").count(), 1);
  assert.equal(await p.locator(".site-header--global").count(), 0);
  await p.setViewportSize({ width: 1376, height: 950 });
  await p.goto(base + "/studio", { waitUntil: "networkidle" });
  await p.emulateMedia({ reducedMotion: "no-preference" });
  const wheels = p.locator(".lsv-mechanism__wheel");
  const before = await wheels
    .first()
    .evaluate((n) => getComputedStyle(n).transform);
  await p.waitForTimeout(400);
  const after = await wheels
    .first()
    .evaluate((n) => getComputedStyle(n).transform);
  assert.notEqual(before, after);
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/compiled.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks: [
          "Actual compiled FR/EN Studio: light composition, 10 internal rotating wheels, brighter mechanism and no overflow",
          "Missing Studio detail returns 404; unauthenticated admin/security/media APIs return 401; security page redirects to login without public shell",
        ],
        errors,
        scope:
          "Built local site, no production CMS credentials; populated content tested separately",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} compiled Studio views + routing, auth and original animation checks`,
  );
} finally {
  await b.close();
}

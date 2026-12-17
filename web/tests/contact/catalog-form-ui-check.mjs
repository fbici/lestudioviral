import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch();
const p = await b.newPage(),
  errors = [],
  checks = [];
p.on("pageerror", (e) => errors.push(e.message));
let payload;
try {
  await p.route("**/api/admin/workspace?resource=categories", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await p.route("**/api/admin/catalog", async (r) => {
    payload = r.request().postDataJSON();
    return r.fulfill({
      json: { ok: true, id: "10000000-0000-4000-8000-000000000002" },
    });
  });
  await p.route("**/api/admin/media", (r) =>
    r.fulfill({
      json: {
        items: [
          {
            id: "10000000-0000-4000-8000-000000000011",
            fileName: "video-test.mp4",
            mimeType: "video/mp4",
          },
          {
            id: "10000000-0000-4000-8000-000000000012",
            fileName: "son-test.mp3",
            mimeType: "audio/mpeg",
          },
          {
            id: "10000000-0000-4000-8000-000000000013",
            fileName: "edition-test.pdf",
            mimeType: "application/pdf",
          },
        ],
      },
    }),
  );
  for (const [type, subtype, destination] of [
    ["product", "ebook", "Boutique"],
    ["product", "digital", "Boutique"],
    ["project", null, "Projets"],
    ["experiment", null, "Projets"],
  ]) {
    await p.goto(
      "http://127.0.0.1:5174/tests/visual/index.html?view=catalog-new",
      { waitUntil: "networkidle" },
    );
    await p.locator("[name=type]").selectOption(type);
    assert.match(
      await p.getByRole("note").innerText(),
      new RegExp(destination),
    );
    assert.equal(
      await p.locator("[name=storeKey]").count(),
      type === "product" ? 1 : 0,
    );
    await p.getByLabel("Titre", { exact: true }).fill("Une publication");
    await p.getByLabel("Slug", { exact: true }).fill("une-publication");
    await p.locator("[name=status]").selectOption("published");
    await p.locator("[name=visibility]").selectOption("public");
    if (subtype) {
      await p.locator("[name=productType]").fill(subtype);
      await p.locator("[name=storeKey]").selectOption("academi-digital");
    }
    if (type === "creative") {
      await p
        .getByRole("button", {
          name: "Choisir dans la médiathèque",
          exact: true,
        })
        .click();
      for (const id of ["11", "12", "13"])
        await p
          .getByLabel("Ajouter un média existant")
          .selectOption(`10000000-0000-4000-8000-0000000000${id}`);
      assert.deepEqual(
        await p
          .locator(".cms-media-row select")
          .evaluateAll((ns) => ns.map((n) => n.value)),
        ["video", "audio", "document"],
      );
    }
    const request = p.waitForRequest(
      (r) => r.url().endsWith("/api/admin/catalog") && r.method() === "POST",
    );
    await p
      .getByRole("button", { name: "Créer la fiche", exact: true })
      .click();
    await request;
    assert.equal(payload.type, type);
    assert.equal(payload.status, "published");
    assert.equal(payload.visibility, "public");
    if (subtype) {
      assert.equal(payload.productType, subtype);
      assert.equal(payload.storeKey, "academi-digital");
    }
    if (type === "creative")
      assert.deepEqual(
        payload.media.map((m) => m.media_role),
        ["video", "audio", "document"],
      );
    checks.push(
      `${type}/${subtype || "-"}: correct fields, destination and POST payload`,
    );
  }
  assert.deepEqual(errors, []);
  fs.mkdirSync("../docs/validation-catalog-form", { recursive: true });
  fs.writeFileSync(
    "../docs/validation-catalog-form/ui.json",
    JSON.stringify(
      {
        status: "PASS",
        checks,
        errors,
        scope: "Actual shared form, five creation flows, mock admin API only",
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: 4 shared product/project/experiment flows (Studio has its dedicated suite)",
  );
} finally {
  await b.close();
}

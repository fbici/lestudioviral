import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch(),
  p = await b.newPage({ reducedMotion: "reduce" }),
  errors = [],
  views = [],
  checks = [];
p.on("pageerror", (e) => errors.push(e.message));
const base = "http://127.0.0.1:5174/tests/visual/index.html?view=",
  out = "../docs/validation-project-communication";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1376, 390, 320])
    for (const locale of ["fr", "en"])
      for (const kind of ["dev", "live", "wait", "about", "404"]) {
        await p.setViewportSize({ width, height: 950 });
        await p.goto(`${base}detail-communication-${kind}-${locale}`, {
          waitUntil: "networkidle",
        });
        assert.equal(await p.locator("main h1").count(), 1);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${kind}:${locale}:${width}`,
        );
        if (kind === "dev" || kind === "live") {
          assert.equal(await p.locator(".case-cover__image").count(), 1);
          assert.equal(await p.locator(".case-media-gallery img").count(), 1);
          for (const image of await p.locator("main img").all())
            assert.ok(
              await image.evaluate(async (n) => {
                await n.decode();
                return n.naturalWidth > 0;
              }),
            );
          if (kind === "dev") {
            assert.equal(
              await p.locator(".project-development-notice").count(),
              1,
            );
            assert.ok(
              !(await p.locator("main").innerText()).includes(
                "DESCRIPTION-COMPLETE-RESERVEE",
              ),
            );
            assert.ok(
              !(await p.locator("main").innerText()).includes(
                "FONCTIONNALITE-RESERVEE",
              ),
            );
            assert.equal(
              await p.locator('a[href="https://project.example.test"]').count(),
              0,
            );
            assert.ok(
              (await p
                .locator(
                  `a[href="${locale === "en" ? "/en/projects" : "/projets"}/projet-test/access"]`,
                )
                .count()) >= 1,
            );
          } else {
            assert.equal(
              await p.locator(".project-development-notice").count(),
              0,
            );
            assert.ok(
              (await p.locator("main").innerText()).includes(
                "DESCRIPTION-COMPLETE-RESERVEE",
              ),
            );
            assert.equal(
              await p.locator('a[href="https://project.example.test"]').count(),
              1,
            );
            assert.equal(
              await p
                .locator('a[href="https://project.example.test"]')
                .getAttribute("rel"),
              "noopener noreferrer",
            );
          }
        } else if (kind === "about") {
          assert.equal(
            await p.locator(".editorial-content > ul > li").count(),
            8,
          );
          assert.equal(
            await p
              .locator(".editorial-content")
              .evaluate((n) => n.querySelector("script") !== null),
            false,
          );
          assert.ok(
            (await p.locator(".editorial-content").innerText()).includes(
              "Tu y trouveras également",
            ),
          );
          assert.equal(
            await p
              .locator(".editorial-content > ul")
              .evaluate(
                (n) =>
                  getComputedStyle(n).gridTemplateColumns.split(" ").length,
              ),
            width === 1376 ? 2 : 1,
          );
        } else if (kind === "wait") {
          assert.equal(
            await p.locator(".site-header--global").isVisible(),
            false,
          );
          assert.equal(await p.locator(".global-footer").isVisible(), false);
          const box = await p.locator(".project-unavailable").boundingBox();
          assert.equal(Math.round(box.width), width);
          assert.ok(box.height >= 950);

          assert.ok(
            await p.locator(".project-unavailable img").evaluate(async (n) => {
              await n.decode();
              return n.naturalWidth > 0;
            }),
          );
          assert.equal(
            await p
              .locator(".project-unavailable__actions .lux-button")
              .count(),
            2,
          );
          assert.equal(await p.locator(".lux-not-found__code").count(), 0);
        } else {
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
        if (width !== 320 && locale === "fr")
          await p.screenshot({
            path: `${out}/${kind}-${width}.png`,
            fullPage: true,
            animations: "disabled",
          });
        views.push({ width, locale, kind });
      }
  checks.push(
    "30 FR/EN/mobile/desktop views: formatted plain ebook text with 8 semantic domain cards; developing/live project states; real cover/gallery image bytes; no unfinished external link; waiting art and genuine 404 remain distinct",
  );
  // Persistent shell nodes demonstrate CSS restoration during client navigation.
  await p.goto(base + "detail-communication-wait-fr", {
    waitUntil: "networkidle",
  });
  await p.evaluate(() => {
    for (const [tag, cls] of [
      ["header", "site-header--global"],
      ["footer", "global-footer"],
    ]) {
      const node = document.createElement(tag);
      node.className = cls;
      node.dataset.persistentShell = "true";
      node.textContent = "Shell restoration test";
      document.body.appendChild(node);
    }
  });
  assert.equal(
    await p.locator("[data-persistent-shell]").first().isVisible(),
    false,
  );
  await p.evaluate(() => {
    history.pushState({}, "", "?view=detail-communication-dev-fr");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await p.locator(".project-development-notice").waitFor();
  assert.equal(
    await p.locator("[data-persistent-shell]").first().isVisible(),
    true,
  );
  assert.equal(
    await p.locator("[data-persistent-shell]").last().isVisible(),
    true,
  );
  await p.evaluate(() =>
    document
      .querySelectorAll("[data-persistent-shell]")
      .forEach((n) => n.remove()),
  );
  checks.push(
    "Standalone access: full viewport background and readable overlay, header/footer hidden in FR/EN at all widths; shell restored immediately after client navigation to project detail",
  );
  const id = "10000000-0000-4000-8000-000000000002",
    coverId = "10000000-0000-4000-8000-000000000003";
  let payload, method;
  await p.route("**/api/admin/workspace?resource=categories", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await p.route("**/api/admin/media", (r) =>
    r.request().method() === "POST"
      ? r.fulfill({ json: { id: coverId, key: "fixture/project-cover.jpg" } })
      : r.fulfill({ json: { items: [] } }),
  );
  await p.route("**/api/media/fixture/project-cover.jpg", async (r) => {
    const image = await p.request.get(
      "http://127.0.0.1:5174/images/studio-interior.jpg",
    );
    return r.fulfill({ contentType: "image/jpeg", body: await image.body() });
  });
  await p.route("**/api/admin/catalog", async (r) => {
    payload = r.request().postDataJSON();
    method = r.request().method();
    return r.fulfill({ json: { ok: true, id } });
  });
  await p.setViewportSize({ width: 1376, height: 950 });
  await p.goto(base + "catalog-new", { waitUntil: "networkidle" });
  await p.locator("[name=type]").selectOption("project");
  assert.equal(
    await p.locator("[name=progressStatus]").inputValue(),
    "in_progress",
  );
  await p.getByLabel("Titre", { exact: true }).fill("Le projet de test");
  await p.getByLabel("Slug", { exact: true }).fill("projet-de-test");
  await p
    .getByLabel("Description", { exact: true })
    .fill("La description complète du projet.");
  await p.locator("[name=status]").selectOption("published");
  await p.locator("[name=visibility]").selectOption("public");
  await p
    .locator(
      'input[type=file][accept="image/png,image/jpeg,image/webp,image/avif"]',
    )
    .setInputFiles("public/images/studio-interior.jpg");
  await p.waitForFunction(
    () =>
      document.querySelector('input[aria-label="URL : Image de couverture"]')
        ?.value === "/api/media/fixture/project-cover.jpg",
  );
  await p.getByRole("button", { name: "Créer la fiche", exact: true }).click();
  await p.waitForTimeout(100);
  assert.equal(method, "POST");
  assert.equal(payload.type, "project");
  assert.equal(payload.progressStatus, "in_progress");
  assert.equal(payload.media[0].media_id, coverId);
  assert.equal(payload.media[0].media_role, "cover");
  assert.equal(
    payload.translations[0].description,
    "La description complète du projet.",
  );
  const saved = payload;
  await p.route("**/api/admin/catalog?id=*", (r) =>
    r.fulfill({
      json: {
        items: [
          {
            id,
            item_type: "project",
            status: "published",
            visibility: "public",
            progress_status: "in_progress",
            translations: saved.translations,
            product: null,
            media: [
              {
                media_id: coverId,
                media_role: "cover",
                asset: {
                  storage_key: "fixture/project-cover.jpg",
                  mime_type: "image/jpeg",
                },
              },
            ],
            links: [],
            categories: [],
            technologies: [],
          },
        ],
      },
    }),
  );
  await p.goto(base + "catalog-edit", { waitUntil: "networkidle" });
  assert.equal(
    await p
      .getByLabel("URL : Image de couverture", { exact: true })
      .inputValue(),
    "/api/media/fixture/project-cover.jpg",
  );
  await p.locator("[name=progressStatus]").selectOption("completed");
  await p.getByRole("button", { name: "Ajouter un lien", exact: true }).click();
  await p.getByLabel("Libellé", { exact: true }).fill("Visiter le projet");
  await p
    .getByLabel("URL HTTPS", { exact: true })
    .fill("https://project.example.test");
  await p
    .getByRole("button", { name: "Enregistrer les modifications", exact: true })
    .click();
  await p.getByText("Fiche enregistrée.", { exact: false }).waitFor();
  assert.equal(method, "PATCH");
  assert.equal(payload.progressStatus, "completed");
  assert.equal(payload.links[0].url, "https://project.example.test");
  assert.equal(payload.media[0].media_id, coverId);
  checks.push(
    "Real project form POST: title/slug/description/publication + direct uploaded cover and development status; reload real editor, PATCH completed with public link, cover retained",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/ui.json`,
    JSON.stringify(
      {
        status: "PASS",
        views,
        checks,
        errors,
        scope:
          "Real components/editor, fixture content and simulated admin upload/REST; no production data",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} communication viewports + full project editor lifecycle`,
  );
} finally {
  await b.close();
}

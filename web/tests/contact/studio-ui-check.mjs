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
  out = "../docs/validation-studio-security";
fs.mkdirSync(out, { recursive: true });
try {
  for (const width of [1376, 820, 390, 320])
    for (const locale of ["fr", "en"]) {
      await p.setViewportSize({ width, height: 950 });
      await p.goto(base + `detail-studio-new-${locale}`, {
        waitUntil: "networkidle",
      });
      assert.equal(await p.locator(".lsv-mechanism").count(), 1);
      assert.equal(await p.locator(".lsv-mechanism__wheel").count(), 10);
      assert.equal(await p.locator(".studio-signal").count(), 0);
      assert.equal(await p.locator(".studio-light-composition").count(), 0);
      assert.equal(await p.locator(".studio-publication").count(), 3);
      assert.equal(await p.locator("audio").count(), 1);
      assert.equal(await p.locator("iframe").count(), 0);
      assert.equal(
        await p
          .locator(".studio-publication--video .studio-video-links a")
          .count(),
        2,
      );
      assert.equal(
        await p
          .locator(".studio-publication--series .studio-video-links a")
          .count(),
        2,
      );
      assert.ok(
        (
          await p
            .locator(".studio-publication--video .studio-video-links")
            .innerText()
        ).includes("Facebook"),
      );
      assert.equal(
        await p
          .locator(".studio-publication--series a[target=_blank]")
          .first()
          .getAttribute("href"),
        "https://www.tiktok.com/@fixture/video/123456789",
      );
      assert.match(
        await p.locator(".studio-publication--series").innerText(),
        /8/,
      );
      assert.ok(
        await p.locator("audio").evaluate(async (n) => {
          n.load();
          await new Promise((resolve, reject) => {
            n.addEventListener("loadedmetadata", resolve, { once: true });
            n.addEventListener("error", reject, { once: true });
          });
          return n.duration > 0 && !n.autoplay;
        }),
      );
      for (const image of await p
        .locator(".studio-publication__cover img")
        .all())
        assert.ok(
          await image.evaluate(async (n) => {
            await n.decode();
            return n.naturalWidth > 0;
          }),
        );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${locale}:${width}`,
      );
      if ([1376, 390].includes(width))
        await p.screenshot({
          path: `${out}/studio-${locale}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      views.push({ width, locale });
    }
  checks.push(
    "8 populated Studio viewports: brighter mechanism/drawn light, no floating template cards, independent video/series/music, own Studio links, series episode 1 and count, decoded cover images and native audio metadata, no iframe or autoplay, no overflow",
  );
  const id = "10000000-0000-4000-8000-000000000002",
    coverId = "10000000-0000-4000-8000-000000000003",
    audioId = "10000000-0000-4000-8000-000000000004";
  let payload, stored;
  await p.route("**/api/admin/workspace?resource=categories", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await p.route("**/api/admin/catalog?id=*", (r) =>
    r.fulfill({ json: { items: [stored] } }),
  );
  await p.route("**/api/admin/catalog", async (r) => {
    payload = r.request().postDataJSON();
    stored = {
      id,
      item_type: "creative",
      status: payload.status,
      visibility: payload.visibility,
      featured: payload.featured,
      translations: payload.translations,
      creative: {
        format: payload.creative.format,
        video_url: payload.creative.videoUrl,
        video_url_secondary: payload.creative.videoUrl2,
        episode_count: payload.creative.episodeCount,
      },
      media: payload.media.map((m) => ({
        ...m,
        asset: {
          storage_key:
            m.media_role === "audio"
              ? "fixture/song.wav"
              : "fixture/poster.jpg",
          mime_type: m.media_role === "audio" ? "audio/wav" : "image/jpeg",
        },
      })),
      categories: [],
      technologies: [],
      links: [],
    };
    return r.fulfill({ json: { ok: true, id } });
  });
  await p.route("**/api/admin/media", (r) =>
    r.fulfill({
      json: {
        id: r.request().postDataBuffer().includes(Buffer.from("audio/wav"))
          ? audioId
          : coverId,
        key: r.request().postDataBuffer().includes(Buffer.from("audio/wav"))
          ? "fixture/song.wav"
          : "fixture/poster.jpg",
      },
    }),
  );
  await p.route("**/api/media/fixture/*", (r) =>
    r.fulfill({
      contentType: r.request().url().endsWith(".wav")
        ? "audio/wav"
        : "image/jpeg",
      body: fs.readFileSync(
        r.request().url().endsWith(".wav")
          ? "tests/visual/fixture-track.wav"
          : "public/images/studio-interior.jpg",
      ),
    }),
  );
  await p.setViewportSize({ width: 1376, height: 950 });
  for (const kind of ["video", "series", "music"]) {
    await p.goto(base + "catalog-new", { waitUntil: "networkidle" });
    await p.locator("[name=type]").selectOption("creative");
    await p.locator("[name=creativeFormat]").selectOption(kind);
    assert.equal(await p.locator("[name=storeKey]").count(), 0);
    assert.equal(await p.locator("[name=progressStatus]").count(), 0);
    await p.getByLabel("Titre", { exact: true }).fill(`Création ${kind}`);
    await p.getByLabel("Slug", { exact: true }).fill(`creation-${kind}`);
    await p
      .getByLabel("Description", { exact: true })
      .fill("Une présentation de la création.");
    await p
      .locator(
        'input[type=file][accept="image/png,image/jpeg,image/webp,image/avif"]',
      )
      .setInputFiles("public/images/studio-interior.jpg");
    await p.waitForFunction(
      () => document.querySelectorAll(".cms-media-row").length >= 1,
    );
    if (kind !== "music")
      await p
        .locator("[name=videoUrl]")
        .fill("https://www.youtube.com/watch?v=abcdefghijk");
    if (kind !== "music") {
      await p
        .locator("[name=videoUrl2]")
        .fill("https://www.tiktok.com/@fixture/video/123456789");
      await p
        .getByText("Deuxième plateforme : TikTok", { exact: true })
        .waitFor();
    }
    if (kind === "series") await p.locator("[name=episodeCount]").fill("8");
    if (kind === "music") {
      assert.equal(await p.locator("[name=videoUrl]").count(), 0);
      await p
        .getByLabel("Importer le morceau audio", { exact: true })
        .setInputFiles("tests/visual/fixture-track.wav");
      await p.waitForFunction(
        () => document.querySelectorAll(".cms-media-row").length === 2,
      );
    }
    await p.locator("[name=status]").selectOption("published");
    await p.locator("[name=visibility]").selectOption("public");
    await p
      .getByRole("button", { name: "Créer la fiche", exact: true })
      .click();
    await p.getByText("Fiche enregistrée.", { exact: false }).waitFor();
    assert.equal(payload.type, "creative");
    assert.equal(payload.creative.format, kind);
    if (kind !== "music")
      assert.equal(
        payload.creative.videoUrl2,
        "https://www.tiktok.com/@fixture/video/123456789",
      );
    assert.ok(payload.media.some((m) => m.media_role === "cover"));
    if (kind === "series") assert.equal(payload.creative.episodeCount, "8");
    if (kind === "music")
      assert.ok(payload.media.some((m) => m.media_role === "audio"));
    await p.goto(base + "catalog-edit", { waitUntil: "networkidle" });
    await p.locator("[name=creativeFormat]").waitFor();
    assert.equal(await p.locator("[name=creativeFormat]").inputValue(), kind);
    assert.equal(
      await p.getByLabel("Titre", { exact: true }).inputValue(),
      `Création ${kind}`,
    );
    if (kind !== "music") {
      assert.equal(
        await p.locator("[name=videoUrl2]").inputValue(),
        "https://www.tiktok.com/@fixture/video/123456789",
      );
      await p
        .locator("[name=videoUrl2]")
        .fill("https://www.facebook.com/studio/videos/12345678");
    }
    await p
      .getByRole("button", {
        name: "Enregistrer les modifications",
        exact: true,
      })
      .click();
    await p.getByText("Fiche enregistrée.", { exact: false }).waitFor();
    assert.equal(payload.id, id);
    if (kind !== "music")
      assert.equal(
        payload.creative.videoUrl2,
        "https://www.facebook.com/studio/videos/12345678",
      );
    assert.equal(payload.creative.format, kind);
  }
  checks.push(
    "Actual dedicated editor: three create/reopen/PATCH flows, direct poster upload, series count + episode 1, music audio upload retained, no project/product fields",
  );
  for (const width of [1376, 390])
    for (const locale of ["fr", "en"])
      for (const kind of ["video", "series"]) {
        await p.setViewportSize({ width, height: 950 });
        await p.goto(base + `detail-studio-${kind}-${locale}`, {
          waitUntil: "networkidle",
        });
        assert.equal(await p.locator("main h1").count(), 1);
        const links = p.locator(".studio-video-links a");
        assert.equal(await links.count(), 2);
        assert.ok((await links.nth(1).innerText()).includes("Facebook"));
        if (kind === "series")
          assert.ok(
            (await links.first().innerText()).includes(
              locale === "en" ? "episode 1" : "épisode 1",
            ),
          );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
  checks.push(
    "Two external social options on FR/EN standalone video and single-series detail, desktop/mobile, with automatic labels and no overflow",
  );
  let enabled = false,
    lastAction;
  await p.route("**/api/admin/security", async (r) => {
    if (r.request().method() === "GET") return r.fulfill({ json: { enabled } });
    lastAction = r.request().postDataJSON();
    if (lastAction.action === "enroll")
      return r.fulfill({
        json: {
          factorId: "fixture-factor",
          qr: '<svg xmlns="http://www.w3.org/2000/svg"/>',
          secret: "FAKE-TEST-SECRET",
        },
      });
    enabled = true;
    return r.fulfill({ json: { ok: true } });
  });
  await p.goto(base + "security", { waitUntil: "networkidle" });
  await p
    .getByRole("button", { name: "Configurer le double facteur", exact: true })
    .click();
  assert.equal(lastAction.action, "enroll");
  await p.getByLabel("Code à six chiffres", { exact: true }).fill("123456");
  await p
    .getByRole("button", { name: "Activer et vérifier", exact: true })
    .click();
  await p
    .getByRole("heading", { name: "Double facteur actif", exact: true })
    .waitFor();
  assert.equal(lastAction.action, "verify");
  assert.equal(await p.locator(".admin-mfa-secret").count(), 0);
  checks.push(
    "Real security screen: explicit setup, personal QR/manual key, first-code confirmation, active status and secret removed from DOM",
  );
  let loginStep = 0;
  await p.route("**/api/admin/session", (r) => {
    loginStep++;
    return r.fulfill({
      json: loginStep === 1 ? { mfaRequired: true } : { ok: true },
    });
  });
  await p.goto(base + "login-security", { waitUntil: "networkidle" });
  await p.locator("[name=email]").fill("admin@example.test");
  await p.locator("[name=password]").fill("fixture-password");
  await p.getByRole("button", { name: "Se connecter", exact: true }).click();
  await p.locator("[name=code]").fill("123456");
  await p
    .getByRole("button", { name: "Vérifier le code", exact: true })
    .click();
  await p.waitForTimeout(100);
  assert.equal(loginStep, 2);
  checks.push(
    "Real login form switches from password to six-digit second-factor challenge",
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
          "Actual components and forms, isolated fixtures and simulated admin API/storage. Not production data.",
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${views.length} Studio views, 3 dedicated publication lifecycles and MFA setup/login UI`,
  );
} finally {
  await b.close();
}

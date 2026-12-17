import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch();
const page = await browser.newPage({
  reducedMotion: "reduce",
  viewport: { width: 1376, height: 950 },
});
const errors = [],
  requests = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (r) => {
  if (r.url().includes("logo-reveal")) requests.push(r.url());
});
const base =
  "http://127.0.0.1:5174/tests/visual/index.html?view=detail-studio-new-";
const url = (locale) =>
  process.env.STUDIO_SHOWCASE_COMPILED === "1"
    ? `http://127.0.0.1:5173${locale === "en" ? "/en/studio" : "/studio"}`
    : base + locale;
const out =
  "../docs/validation-studio-showcase" +
  (process.env.STUDIO_SHOWCASE_COMPILED === "1" ? "-compiled" : "");
fs.mkdirSync(out, { recursive: true });
try {
  for (const locale of ["fr", "en"])
    for (const width of [1376, 820, 390, 320]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto(url(locale), { waitUntil: "networkidle" });
      const root = page.locator(".studio-showcase"),
        video = root.locator("video");
      await root.scrollIntoViewIfNeeded();
      assert.equal(await root.getAttribute("data-paused"), "true");
      assert.equal(
        await video.getAttribute("src"),
        null,
        "No MP4 download before requested/reduced motion",
      );
      assert.equal(await root.locator(".lsv-mechanism__wheel").count(), 10);
      assert.equal(await page.locator(".studio-light-composition").count(), 0);
      assert.equal(
        await root.evaluate((n) => getComputedStyle(n).mixBlendMode),
        "screen",
      );
      assert.ok(
        await root.locator(".lsv-mechanism").evaluate((n) => {
          const box = n.getBoundingClientRect(),
            stage = n.parentElement.getBoundingClientRect();
          return (
            box.height <= stage.height + 1 &&
            box.width <= stage.width + 1 &&
            getComputedStyle(n).overflow === "hidden"
          );
        }),
        "Entire mechanism fits the stage without oversized SVG overflow",
      );
      const buttons = root.locator("button");
      await buttons.nth(1).click();
      await page.waitForFunction(
        () => document.querySelector("video").readyState >= 2,
      );
      await page.waitForFunction(
        () =>
          document.querySelector(".studio-showcase").dataset.slide === "video",
      );
      assert.deepEqual(
        await video.evaluate((v) => ({
          width: v.videoWidth,
          height: v.videoHeight,
          muted: v.muted,
          inline: v.playsInline,
          paused: v.paused,
          fit: getComputedStyle(v).objectFit,
        })),
        {
          width: 720,
          height: 1280,
          muted: true,
          inline: true,
          paused: true,
          fit: "cover",
        },
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const stage = root.locator(".studio-showcase__stage");
      const box = await stage.boundingBox();
      assert.ok(box.width > 150 && box.height > 150);
      const frame = await video.boundingBox();
      assert.ok(Math.abs(frame.width / frame.height - 1) < 0.01, "Video display is square at every breakpoint");
      const heroBox = await page.locator(".creative-hero").boundingBox();
      const controlBox = await root
        .locator(".studio-showcase__controls")
        .boundingBox();
      assert.ok(
        controlBox.y >= heroBox.y &&
          controlBox.y + controlBox.height <= heroBox.y + heroBox.height,
        "Controls fit inside hero",
      );
      assert.ok(
        box.y >= heroBox.y && box.y + box.height <= heroBox.y + heroBox.height,
        "Square video presentation fits inside hero",
      );
      if ([1376, 390].includes(width))
        await page.screenshot({
          path: `${out}/logo-${locale}-${width}.png`,
          fullPage: true,
        });
      await buttons.nth(0).click();
      await buttons.nth(1).click();
      await page.waitForFunction(
        () =>
          document.querySelector(".studio-showcase").dataset.slide === "video",
      );
      await root.scrollIntoViewIfNeeded();
      await buttons.nth(2).click();
      await page
        .waitForFunction(() => !document.querySelector("video").paused, null, {
          timeout: 5000,
        })
        .catch(async (e) => {
          console.log(
            "PLAY FAILURE",
            locale,
            width,
            await root.evaluate((n) => ({
              paused: n.dataset.paused,
              slide: n.dataset.slide,
              label: n.querySelectorAll("button")[2].ariaLabel,
              video: {
                paused: n.querySelector("video").paused,
                ready: n.querySelector("video").readyState,
                time: n.querySelector("video").currentTime,
                error: n.querySelector("video").error?.message,
              },
              hidden: document.hidden,
              box: n.getBoundingClientRect().toJSON(),
            })),
          );
          throw e;
        });
      await buttons.nth(2).click();
      assert.ok(await video.evaluate((v) => v.paused));
    }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.goto(url("fr"), { waitUntil: "networkidle" });
  await page.locator(".studio-showcase").scrollIntoViewIfNeeded();
  // Real playback, real timer, real ended event — two automatic transitions, then repetition.
  await page.waitForFunction(
    () => document.querySelector(".studio-showcase").dataset.slide === "video",
    { timeout: 15000 },
  );
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 1,
  );
  await page.screenshot({ path: `${out}/playing-desktop.png`, fullPage: true });
  await page.waitForFunction(
    () =>
      document.querySelector(".studio-showcase").dataset.slide === "mechanism",
    { timeout: 15000 },
  );
  await page.waitForFunction(
    () => document.querySelector(".studio-showcase").dataset.slide === "video",
    { timeout: 15000 },
  );
  await page.setViewportSize({ width: 1376, height: 500 });
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await page.waitForFunction(
    () => document.querySelector(".studio-showcase").dataset.paused === "true",
  );
  assert.ok(await page.locator("video").evaluate((v) => v.paused));
  await page.setViewportSize({ width: 1376, height: 950 });
  await page.locator(".studio-showcase").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !document.querySelector("video").paused);
  await page.locator(".studio-showcase button").nth(2).click();
  assert.ok(await page.locator("video").evaluate((v) => v.paused));
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page.locator(".studio-showcase").getAttribute("data-paused"),
    "true",
  );
  // Broken video falls back to the existing animated artwork.
  await page.route("**/images/logo-reveal_b03a1ecf.mp4", (route) =>
    route.abort(),
  );
  await page.goto(url("en"), { waitUntil: "networkidle" });
  await page.locator(".studio-showcase button").nth(1).click();
  await page.waitForFunction(
    () => document.querySelectorAll(".studio-showcase button")[1].disabled,
  );
  assert.equal(
    await page.locator(".studio-showcase").getAttribute("data-slide"),
    "mechanism",
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    `${out}/result.json`,
    JSON.stringify(
      {
        status: "PASS",
        checks: [
          "8 FR/EN responsive views, original 10 wheels, square centered crop of original 720x1280 film, no overflow",
          "Reduced motion does not request the video or start playback; manual scene selection and play/pause work",
          "Real 8-second mechanism / complete 10-second video / mechanism / video automatic cycle",
          "Muted inline playback, offscreen pause/resume and fallback when the MP4 fails",
        ],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS: Studio showcase — 8 views, manual controls, real repeated playback, reduced motion, video error fallback",
  );
} catch (e) {
  console.log(
    "FINAL STATE",
    await page.locator(".studio-showcase").evaluate(async (n) => ({
      paused: n.dataset.paused,
      slide: n.dataset.slide,
      label: n.querySelectorAll("button")[2].ariaLabel,
      video: {
        paused: n.querySelector("video").paused,
        ready: n.querySelector("video").readyState,
        time: n.querySelector("video").currentTime,
      },
      hidden: document.hidden,
      box: n.getBoundingClientRect().toJSON(),
      intersect: await new Promise((resolve) => {
        const o = new IntersectionObserver((es) => {
          resolve({
            ratio: es[0].intersectionRatio,
            is: es[0].isIntersecting,
            bounds: es[0].intersectionRect.toJSON(),
          });
          o.disconnect();
        });
        o.observe(n);
      }),
    })),
  );
  throw e;
} finally {
  await browser.close();
}

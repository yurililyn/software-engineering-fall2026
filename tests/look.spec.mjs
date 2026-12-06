import { test, expect } from "@playwright/test";

const scenePages = [
  ["index.html", "home"],
  ["simulators.html", "simulators"],
  ["favorite-music.html", "music"],
  ["404.html", "not-found"],
];

const otherPages = [
  ["favorite-games.html", "favorite-games"],
  ["pets.html", "pets"],
  ["photography.html", "photography"],
];

const viewports = [
  { width: 1280, height: 900, label: "1280" },
  { width: 375, height: 812, label: "375x812" },
  { width: 375, height: 667, label: "375x667" },
];

test("capture desktop and mobile views", async ({ page }) => {
  test.setTimeout(90_000);
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const [path, name] of scenePages) {
      await page.goto(`/${path}`);
      await expect(page.locator(".scene-stage")).toBeVisible();
      await expect(page.locator(".scene-stage")).toHaveClass(/is-ready/, { timeout: 10_000 });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(() => ({
        horizontal: document.documentElement.scrollWidth - window.innerWidth,
        vertical: document.documentElement.scrollHeight - window.innerHeight,
      }));
      expect(overflow.horizontal, `${name} overflows horizontally at ${viewport.label}`).toBeLessThanOrEqual(1);
      expect(overflow.vertical, `${name} overflows vertically at ${viewport.label}`).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `test-results/${name}-${viewport.label}.png` });
    }
    for (const [path, name] of otherPages) {
      await page.goto(`/${path}`);
      await page.waitForTimeout(550);
      const overflow = await page.evaluate(() => ({
        horizontal: document.documentElement.scrollWidth - window.innerWidth,
        vertical: document.documentElement.scrollHeight - window.innerHeight,
      }));
      expect(overflow.horizontal, `${name} overflows horizontally at ${viewport.label}`).toBeLessThanOrEqual(1);
      expect(overflow.vertical, `${name} overflows vertically at ${viewport.label}`).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `test-results/${name}-${viewport.label}.png` });
    }
  }
});

test("simulators guitar, distortion, piano, drums, and loop studio screenshots at desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/simulators.html");
  await expect(page.locator(".scene-stage")).toHaveClass(/is-ready/, { timeout: 10_000 });
  await page.waitForTimeout(450);
  await page.locator("#instrument-tab-guitar").click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "test-results/simulators-guitar-1280.png" });
  await page.locator('[data-guitar-preset="electric"]').click();
  await page.waitForTimeout(650);
  await page.locator("[data-strum-all]").click();
  await page.waitForTimeout(160);
  await page.screenshot({ path: "test-results/simulators-electric-1280.png" });
  await page.locator("button[data-guitar-distortion]").click();
  await page.waitForTimeout(120);
  await page.locator("[data-strum-all]").click();
  await page.waitForTimeout(130);
  await page.screenshot({ path: "test-results/simulators-distortion-1280.png" });
  await page.locator("#instrument-tab-piano").click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "test-results/simulators-piano-1280.png" });
  await page.locator("#instrument-tab-drums").click();
  await page.waitForTimeout(450);
  await page.locator('.drum-pad[data-drum="kick"]').click();
  await page.locator('.drum-pad[data-drum="crash-1"]').click();
  await page.waitForTimeout(120);
  await page.screenshot({ path: "test-results/simulators-drums-1280.png" });
  await page.locator("[data-sequencer-open]").click();
  await page.waitForTimeout(260);
  await page.screenshot({ path: "test-results/simulators-loop-1280.png" });
  await page.locator('[data-seq-lane="piano"]').click();
  await page.waitForTimeout(180);
  await page.screenshot({ path: "test-results/simulators-loop-piano-1280.png" });
});

test("music energetic playback screenshot at desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/favorite-music.html");
  await expect(page.locator(".scene-stage")).toHaveClass(/is-ready/, { timeout: 10_000 });
  await page.evaluate(() => {
    window.musicIntensityState = { playing: true, energy: 0.94, bpm: 154, progress: 0.5, intensity: 0.96 };
    window.dispatchEvent(new CustomEvent("studio:playback", {
      detail: { playing: true, uri: "spotify:track:30HNANkTBauUjoBofaEwJ1", energy: 0.94, bpm: 154, intensity: 0.96 },
    }));
    document.querySelector(".page-music")?.classList.add("is-playing");
    document.querySelector("[data-now-visual]")?.classList.add("is-playing");
  });
  await page.waitForTimeout(450);
  await page.screenshot({ path: "test-results/music-playing-1280.png" });
});

test("reduced motion keeps the stages visible and static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html");
  await expect(page.locator(".scene-stage")).toBeVisible();
  await expect(page.locator(".scene-stage")).toHaveClass(/is-ready/, { timeout: 10_000 });
  await expect(page.locator(".page-transition")).toHaveClass(/is-ready/);
});

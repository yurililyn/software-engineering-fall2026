import { test, expect } from "@playwright/test";

const pages = [
  ["index.html", "home"],
  ["simulators.html", "simulators"],
  ["favorite-games.html", "favoriteGames"],
  ["favorite-music.html", "music"],
  ["pets.html", "pets"],
  ["photography.html", "photography"],
  ["404.html", "notFound"],
];

for (const [path, pageId] of pages) {
  test(`${path} loads without console or page errors`, async ({ page }) => {
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/${path}`);
    await expect(page.locator("body")).toHaveAttribute("data-page", pageId);
    await expect(page.locator("h1")).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
}

test("navigation, brand label, SFX toggle, and language switcher work", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator(".brand-name")).toHaveText("My Personal Site");
  await expect(page.locator(".primary-nav a")).toHaveCount(6);
  await expect(page.locator("#profile-role")).toHaveText("An ordinary IT student");
  await expect(page.locator("#profile-bio")).toContainText("exploring new technologies");
  await expect(page.locator(".home-statement")).toContainText("express my interests in developing");

  const sfxBtn = page.locator("[data-sfx-toggle]");
  await expect(sfxBtn).toHaveAttribute("aria-pressed", "true");
  await sfxBtn.click();
  await expect(sfxBtn).toHaveAttribute("aria-pressed", "false");
  await sfxBtn.click();
  await expect(sfxBtn).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "RU" }).click();
  await expect(page.locator(".primary-nav a").first()).toHaveText("Главная");
  await expect(page.locator(".brand-name")).toHaveText("Мой личный сайт");

  await page.getByRole("button", { name: "KZ" }).click();
  await expect(page.locator(".primary-nav a").first()).toHaveText("Басты бет");

  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.locator(".primary-nav a").first()).toHaveText("Home");
});

test("local BGM widget shows track 1 on non-pet pages, track 2 on pets, and hides on simulators/music", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator("[data-bgm-widget]")).toBeVisible();
  await expect(page.locator(".bgm-track-title")).toHaveText("Sunlit Clearing Ambiance & Music");
  await expect(page.locator("[data-bgm-audio]")).toHaveAttribute("src", /sunlit-clearing-ambiance\.mp3/);

  await page.goto("/pets.html");
  await expect(page.locator("[data-bgm-widget]")).toBeVisible();
  await expect(page.locator(".bgm-track-title")).toHaveText("silly cat");
  await expect(page.locator("[data-bgm-audio]")).toHaveAttribute("src", /silly-cat\.mp3/);

  await page.goto("/simulators.html");
  await expect(page.locator("[data-bgm-widget]")).toHaveCount(0);
  await page.goto("/favorite-music.html");
  await expect(page.locator("[data-bgm-widget]")).toHaveCount(0);
});

test("favorite games fit on screen with cover art and no CD elements", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/favorite-games.html");
  await expect(page.locator("[data-favorite-card]")).toHaveCount(5);
  await expect(page.locator(".game-cover-img")).toHaveCount(5);
  await expect(page.locator(".game-case-cd")).toHaveCount(0);
  await expect(page.locator("#game-search")).toHaveCount(0);

  const gridOverflow = await page.locator("[data-favorites-grid]").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(gridOverflow).toBeLessThanOrEqual(1);

  await page.locator('[data-favorite-card][data-game-id="counter-strike-2"]').click();
  await expect(page.locator("[data-favorite-title]")).toHaveText("Counter-Strike 2");
  await expect(page.locator("[data-favorite-index]")).toHaveText("03");
  await expect(page.locator('[data-favorite-card][data-game-id="counter-strike-2"]')).toHaveAttribute("aria-pressed", "true");
});

test("Spotify loads only after an explicit click", async ({ page }) => {
  let spotifyRequests = 0;
  await page.route("https://open.spotify.com/**", (route) => {
    spotifyRequests += 1;
    return route.abort();
  });
  await page.goto("/favorite-music.html");
  await expect(page.locator("[data-cassette]")).toHaveCount(15);
  await expect(page.locator("[data-cassette]").first()).toHaveAttribute("data-track-energy", /\d/);
  await expect(page.locator("[data-cassette]").first()).toHaveAttribute("data-track-bpm", /\d/);
  await expect(page.locator("[data-music-wave]")).toBeVisible();
  await expect(page.locator("[data-spotify-frame]")).toBeHidden();
  expect(spotifyRequests).toBe(0);

  await page.locator("[data-spotify-load]").click();
  await expect(page.locator("[data-spotify-frame]")).toBeVisible();
  await expect(page.locator("[data-now-playing] [data-spotify-frame]")).toHaveCount(1);
  await expect(page.locator("iframe[data-spotify-embed]")).toHaveCount(1);
  await expect(page.locator("iframe[data-spotify-embed]")).toHaveAttribute("src", /open\.spotify\.com\/embed\/playlist/);
  expect(spotifyRequests).toBeGreaterThan(0);
});

test("simulators default overview, electric chords, distortion pedal, piano keys and 3-instrument loop studio work", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/simulators.html");

  // Default mode is overview showing all 3D models with no instrument tab active; clicking instruments sounds without leaving overview
  await expect(page.locator("body")).toHaveAttribute("data-active-instrument", "overview");
  await expect(page.locator("#panel-overview")).toBeVisible();
  await expect(page.locator(".instrument-tab.is-active")).toHaveCount(0);
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "hit-drum", pad: "snare" } }));
    window.dispatchEvent(new CustomEvent("studio:scene-action", { detail: { action: "play-piano", midi: 60 } }));
  });
  await expect(page.locator("body")).toHaveAttribute("data-active-instrument", "overview");

  // Switch to Guitar
  await page.locator("#instrument-tab-guitar").click();
  await expect(page.locator("#panel-guitar")).toBeVisible();

  const distBtn = page.locator("button[data-guitar-distortion]");
  await expect(distBtn).toBeDisabled();
  await page.locator('[data-guitar-preset="electric"]').click();
  await expect(distBtn).toBeEnabled();
  await expect(page.locator('.guitar-chords[data-chord-bank="electric"] .chord-button[data-key="t"] strong')).toHaveText("E5↑");
  await expect(page.locator('.guitar-chords[data-chord-bank="electric"] .chord-button[data-key="h"] strong')).toHaveText("A5↑");
  await distBtn.click();
  await expect(distBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body")).toHaveAttribute("data-guitar-distortion", "on");
  await page.locator('[data-guitar-preset="acoustic"]').click();
  await expect(distBtn).toBeDisabled();

  const stringsBox = await page.locator("#guitar-strings").boundingBox();
  const chordsBox = await page.locator('.guitar-chords[data-chord-bank="acoustic"]').boundingBox();
  expect(stringsBox).not.toBeNull();
  expect(chordsBox).not.toBeNull();
  expect(chordsBox.y).toBeGreaterThan(stringsBox.y + stringsBox.height - 2);

  await page.locator("#instrument-tab-piano").click();
  await expect(page.locator(".piano-chord-btn")).toHaveCount(24);
  await expect(page.locator('.piano-chord-btn[data-key="q"] strong')).toHaveText("E");
  await expect(page.locator('.piano-chord-btn[data-key="h"] strong')).toHaveText("Am");
  await expect(page.locator('.piano-chord-btn[data-key=","] strong')).toHaveText("D#m");
  await expect(page.locator('[data-piano-mode="chords"]')).toHaveAttribute("aria-pressed", "true");
  const blackKey = page.locator("#piano-keys-upper .piano-black").first();
  const before = await blackKey.boundingBox();
  await blackKey.dispatchEvent("pointerdown", { button: 0, pointerId: 1 });
  const during = await blackKey.boundingBox();
  expect(Math.abs(during.x - before.x)).toBeLessThan(1.5);
  await blackKey.dispatchEvent("pointerup", { button: 0, pointerId: 1 });

  // Open side-by-side 3-instrument Loop Studio next to the expanded 3D stage
  const drawer = page.locator("[data-sequencer]");
  await expect(drawer).toBeHidden();
  await page.locator("[data-sequencer-open]").click();
  await expect(drawer).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-loop-open", "true");
  const stageBox = await page.locator(".instrument-stage").boundingBox();
  const seqBox = await drawer.boundingBox();
  expect(stageBox).not.toBeNull();
  expect(seqBox).not.toBeNull();
  expect(stageBox.x + stageBox.width).toBeLessThanOrEqual(seqBox.x + 2);
  await expect(page.locator(".seq-row")).toHaveCount(9);
  await expect(page.locator(".step-button")).toHaveCount(128);
  await page.locator('[data-seq-lane="piano"]').click();
  await expect(page.locator(".seq-row")).toHaveCount(25);
  await expect(page.locator('[data-track-label="piano:Em"]')).toHaveText("Em");
  await expect(page.locator('[data-track-label="piano:D#m"]')).toHaveText("D#m");
  await expect(page.locator('[data-track-label="piano:60"]')).toHaveCount(0);
  await page.locator('[data-seq-lane="guitar"]').click();
  await expect(page.locator(".seq-row")).toHaveCount(7);
  await expect(page.locator("[data-seq-guitar-mode]")).toBeVisible();
  await page.locator("[data-sequencer-close]").click();
  await expect(drawer).toBeHidden();
});

test("My Pets Tosha, Motya, and Zyabrick respond to petting and gallery tabs work", async ({ page }) => {
  await page.goto("/pets.html");
  await expect(page.locator('[data-pet="bw-cat"]')).toBeVisible();
  await expect(page.locator('[data-pet="dog"]')).toBeVisible();
  await expect(page.locator('[data-pet="grey-cat"]')).toBeVisible();
  await expect(page.locator('[data-pets-tab="bw-cat"]')).toHaveText("Tosha");
  await expect(page.locator('[data-pets-tab="dog"]')).toHaveText("Motya");
  await expect(page.locator('[data-pets-tab="grey-cat"]')).toHaveText("Zyabrick");
  await expect(page.locator("[data-pet-count]")).toHaveText("0");

  await page.locator('[data-pet="bw-cat"]').click({ force: true });
  await expect(page.locator("[data-pet-count]")).toHaveText("1");
  await page.locator('[data-pet="dog"]').click({ force: true });
  await expect(page.locator("[data-pet-count]")).toHaveText("2");
  await page.locator('[data-pet="grey-cat"]').click({ force: true });
  await expect(page.locator("[data-pet-count]")).toHaveText("3");

  await expect(page.locator('[data-pets-panel="bw-cat"] [data-photo-item]')).toHaveCount(5);
  await page.locator("[data-pets-treat]").click();
  await expect(page.locator(".pet-prop-treat")).toHaveCount(1);
  await page.locator("[data-pets-toy]").click();
  await expect(page.locator(".pet-prop-toy")).toHaveCount(1);
  await page.locator('[data-pets-tab="dog"]').click();
  await expect(page.locator('[data-pets-panel="dog"]')).toBeVisible();
  await expect(page.locator("[data-pet-bio]")).toContainText("good boy");
  await expect(page.locator('[data-pets-panel="dog"] [data-photo-item]')).toHaveCount(5);
  await page.locator('[data-pets-tab="grey-cat"]').click();
  await expect(page.locator('[data-pets-panel="grey-cat"] [data-photo-item]')).toHaveCount(5);
});

test("Photography open landscape view, 7 photos, strip toggle, lightbox, and mood switcher work", async ({ page }) => {
  await page.goto("/photography.html");
  await expect(page.locator("[data-landscape-canvas]")).toBeVisible();
  await expect(page.locator("[data-photo-item]")).toHaveCount(7);
  await page.locator('[data-mood="night"]').click();
  await expect(page.locator('[data-mood="night"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-photo-strip-toggle]").click();
  await expect(page.locator("[data-photography-strip]")).toBeHidden();
  await page.locator("[data-photo-strip-toggle]").click();
  await expect(page.locator("[data-photography-strip]")).toBeVisible();
  await page.locator("[data-photo-item]").first().click();
  await expect(page.locator("[data-photo-lightbox]")).toBeVisible();
  await page.locator("button[data-lightbox-close]").click();
  await expect(page.locator("[data-photo-lightbox]")).toBeHidden();
});

test("3D stages become ready and no corner pixel charms remain", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator(".scene-stage")).toBeVisible();
  await expect(page.locator(".scene-stage")).toHaveClass(/is-ready/, { timeout: 10_000 });
  await expect(page.locator(".pixel-charms")).toHaveCount(0);
  await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);
});

for (const viewport of [
  { width: 375, height: 812 },
  { width: 375, height: 667 },
  { width: 1280, height: 900 },
]) {
  test(`layout does not overflow at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const [path] of pages) {
      await page.goto(`/${path}`);
      const overflow = await page.evaluate(() => ({
        horizontal: document.documentElement.scrollWidth - window.innerWidth,
        vertical: document.documentElement.scrollHeight - window.innerHeight,
      }));
      expect(overflow.horizontal, `${path} overflows horizontally`).toBeLessThanOrEqual(1);
      expect(overflow.vertical, `${path} overflows vertically`).toBeLessThanOrEqual(1);
    }
  });
}

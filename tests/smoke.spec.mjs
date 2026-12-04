import { test, expect } from "@playwright/test";

const pages = [
  ["index.html", "home"],
  ["simulators.html", "simulators"],
  ["games.html", "games"],
  ["favorite-games.html", "favoriteGames"],
  ["favorite-music.html", "music"],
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
    await page.waitForTimeout(600);
    expect(errors).toEqual([]);
  });
}

test("navigation and language switcher work", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator(".primary-nav a")).toHaveCount(5);
  await page.getByRole("button", { name: "RU" }).click();
  await expect(page.locator(".primary-nav a").first()).toHaveText("Главная");
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.locator(".primary-nav a").first()).toHaveText("Home");
});

test("favorite games are a plain list", async ({ page }) => {
  await page.goto("/favorite-games.html");
  await expect(page.locator("[data-favorite-card]")).toHaveCount(5);
  await expect(page.locator("#game-search")).toHaveCount(0);
  await expect(page.locator("[data-filter]")).toHaveCount(0);
  await expect(page.locator("[data-random-game]")).toHaveCount(0);
  await expect(page.locator("#game-dialog")).toHaveCount(0);
});

test("Spotify loads only after an explicit click", async ({ page }) => {
  await page.route("https://open.spotify.com/**", (route) => route.fulfill({
    status: 200,
    contentType: "text/html",
    body: "<!doctype html><title>Spotify test</title>",
  }));
  await page.goto("/favorite-music.html");
  await expect(page.locator(".track-row")).toHaveCount(15);
  await expect(page.locator("iframe[data-spotify-embed]")).toHaveCount(0);
  await page.locator("[data-spotify-load]").click();
  await expect(page.locator("iframe[data-spotify-embed]")).toHaveCount(1);
  await expect(page.locator("iframe[data-spotify-embed]")).toHaveAttribute("src", /open\.spotify\.com\/embed\/playlist/);
});

test("drum sequencer builds an eight by sixteen grid", async ({ page }) => {
  await page.goto("/simulators.html");
  await expect(page.locator(".seq-row")).toHaveCount(9);
  await expect(page.locator(".step-button")).toHaveCount(128);
  await expect(page.locator("[data-seq-play]")).toBeVisible();
  const offStep = page.locator('.step-button[data-track="kick"][data-step="1"]');
  await expect(offStep).toHaveAttribute("aria-pressed", "false");
  await offStep.click();
  await expect(offStep).toHaveAttribute("aria-pressed", "true");
});

test("mobile layout does not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [path] of pages) {
    await page.goto(`/${path}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} overflows horizontally`).toBeLessThanOrEqual(1);
  }
});

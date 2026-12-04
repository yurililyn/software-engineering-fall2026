import { test, expect } from "@playwright/test";

async function revealPage(page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const step = Math.max(240, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 90));
    }
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousBehavior;
  });
  await page.waitForTimeout(600);
}

test("capture desktop and mobile views", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator(".voxel-stage")).toBeVisible();
  await revealPage(page);
  await page.screenshot({ path: "test-results/home-1280.png", fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  await expect(page.locator(".voxel-stage")).toBeVisible();
  await revealPage(page);
  await page.screenshot({ path: "test-results/home-375.png", fullPage: true });
});

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:8090",
    channel: "chrome",
    headless: true,
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: "python3 -m http.server 8090 -d public",
    url: "http://127.0.0.1:8090",
    reuseExistingServer: true,
    timeout: 15_000,
  },
});

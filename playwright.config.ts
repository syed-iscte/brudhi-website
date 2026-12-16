import { defineConfig, devices } from "@playwright/test";

const PORT = 4180;

/** Plays the Christmas game, and checks the question about cookies, in real browsers: npm test */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  // More browsers at a time are too much for a normal laptop, and then the tests are too slow to pass.
  workers: 3,
  timeout: 240_000,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: "node scripts/dev.ts",
    env: { PORT: String(PORT), TESTING: "yes" },
    url: `http://localhost:${PORT}/christmas-game/`,
  },
  projects: [
    { name: "small phone", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 640 } } },
    { name: "iPhone", use: { ...devices["iPhone 15"] } },
    { name: "Firefox", workers: 1, use: { ...devices["Desktop Firefox"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
});

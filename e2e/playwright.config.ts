import path from "node:path";
import { defineConfig } from "@playwright/test";

const port = process.env.E2E_PORT || "8790";
const baseURL = process.env.E2E_BASE_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: ".",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: path.resolve(import.meta.dirname, "../reports/e2e/html"), open: "never" }],
    ["json", { outputFile: path.resolve(import.meta.dirname, "../reports/e2e/results.json") }],
  ],
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : "chrome"),
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});

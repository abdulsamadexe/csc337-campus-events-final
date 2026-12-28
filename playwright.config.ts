import { defineConfig } from "@playwright/test";
import { randomUUID } from "crypto";
const port = process.env.TEST_PORT || "3137";
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  reporter: "list",
  outputDir: "test-results/" + port,
  timeout: 90000,
  use: { baseURL, channel: process.env.PW_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome") },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p " + port,
    url: baseURL,
    timeout: 90000,
    env: {
      NEXTAUTH_URL: baseURL,
      API_BASE_URL: baseURL + "/api/v1",
      DATABASE_URL: "file:test-" + randomUUID() + ".db",
      NEXTAUTH_SECRET: randomUUID(),
    },
  },
});

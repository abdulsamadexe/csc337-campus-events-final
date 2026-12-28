import { defineConfig } from "@playwright/test";
import { randomUUID } from "crypto";
const baseURL = "http://127.0.0.1:3137";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 90000,
  use: { baseURL, channel: process.env.PW_CHANNEL || "chrome" },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p 3137",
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

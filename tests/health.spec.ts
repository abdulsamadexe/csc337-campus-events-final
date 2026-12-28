import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";

test("health reports 503 when its configured API is offline", async ({ request }) => {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3138"], {
    env: { ...process.env, API_BASE_URL: "http://127.0.0.1:3149/api/v1" },
    windowsHide: true,
    stdio: "ignore",
  });
  try {
    await expect.poll(async () => {
      try {
        const res = await request.get("http://127.0.0.1:3138/api/health");
        return [res.status(), (await res.json()).dependencies.api];
      } catch {
        return [];
      }
    }, { timeout: 45000 }).toEqual([503, "down"]);
  } finally {
    server.kill();
  }
});

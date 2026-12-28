import { test, expect } from "@playwright/test";
test("loading, retry, optimistic reservation and rollback on conflict", async ({
  page,
}) => {
  let failing = true;
  await page.route("**/api/account/mine", async (route) => {
    await new Promise((r) => setTimeout(r, 300));
    await route.fulfill({
      status: failing ? 503 : 200,
      json: failing ? { message: "Unavailable" } : [],
    });
  });
  await page.goto("/login");
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Loading reservations…")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible({
    timeout: 20000,
  });
  failing = false;
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("No reservations yet.")).toBeVisible();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/account", async (route) => {
    await gate;
    await route.fulfill({ status: 409, json: { message: "No seats left" } });
  });
  await page.getByRole("combobox").selectOption("2");
  await page.getByRole("button", { name: "Reserve seat" }).click();
  try {
    await expect(page.getByText("Astronomy night · Saving…")).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator("form").getByRole("alert")).toHaveText("No seats left");
  await expect(page.getByText("No reservations yet.")).toBeVisible();
});
test("staff can sign in and see the reservation desk", async ({ page }) => {
  await page.goto("/staff");
  await page.getByLabel("Username").fill("staff1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Reservation desk" }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText("FA23-BCS-005");
});

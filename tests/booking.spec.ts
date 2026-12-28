import { test, expect } from "@playwright/test";
test("student signs in, reserves a seat, and sees a persistent reservation", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Reserve seat" })).toBeEnabled();
  await page.getByRole("combobox").selectOption("1");
  await page.getByRole("button", { name: "Reserve seat" }).click();
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Robotics open studio · reserved" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("Robotics open studio · reserved")).toBeVisible();
  await page.screenshot({path:"evidence/dashboard.png",fullPage:true});
  await page.goto("/staff");
  await expect(page).toHaveURL(/dashboard/);
});
test("catalogue, identity, capacity and forward-only workflow", async ({
  request,
  page,
}) => {
  const api = "/api/v1";
  async function login(username: string) {
    return (
      await (
        await request.post(api + "/auth/login", {
          data: { username, password: "pass1234" },
        })
      ).json()
    ).accessToken;
  }
  const student = { authorization: "Bearer " + (await login("student1")) },
    staff = { authorization: "Bearer " + (await login("staff1")) };
  expect((await request.get(api + "/bookings/mine")).status()).toBe(401);
  expect(
    (await request.get(api + "/bookings", { headers: student })).status(),
  ).toBe(403);
  expect(
    (
      await request.post(api + "/bookings", {
        headers: staff,
        data: { resourceId: 2 },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post(api + "/bookings", {
        headers: student,
        data: { resourceId: 999 },
      })
    ).status(),
  ).toBe(422);
  await page.goto("/resources?q=Astronomy");
  await expect(
    page.getByRole("link", { name: "Astronomy night" }),
  ).toBeVisible();
  await page.goto("/resources?page=2");
  await expect(page.getByText("Climate data workshop")).toBeVisible();
  await page.goto("/resources/2");
  await expect(
    page.getByRole("heading", { name: "Astronomy night" }),
  ).toBeVisible();
  await page.goto("/resources/9999");
  await expect(page.getByText("Event not found")).toBeVisible();
  const create = () =>
    request.post(api + "/bookings", {
      headers: student,
      data: { resourceId: 2 },
    });
  for (let i = 0; i < 14; i++) expect((await create()).status()).toBe(201);
  const results = await Promise.all([create(), create()]);
  expect(results.map((r) => r.status()).sort()).toEqual([201, 409]);
  expect((await results.find((r) => r.status() === 409)!.json()).message).toBe(
    "No seats left",
  );
  const id = (await results.find((r) => r.status() === 201)!.json()).id;
  const advance = (status: string) =>
    request.patch(api + "/bookings/" + id + "/status", {
      headers: staff,
      data: { status },
    });
  expect((await advance("attended")).status()).toBe(409);
  expect((await advance("confirmed")).status()).toBe(200);
  expect((await advance("attended")).status()).toBe(200);
  const health = await request.get("/api/health", {
    headers: { "x-correlation-id": "health-test" },
  });
  expect(health.status()).toBe(200);
  expect(health.headers()["x-correlation-id"]).toBe("health-test");
  expect(await health.json()).toMatchObject({
    dependencies: { api: "up" },
    uptime: expect.any(Number),
    timestamp: expect.any(String),
  });
});

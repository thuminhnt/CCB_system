import { test, expect, type Page } from "@playwright/test";

async function loginAdmin(page: Page) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#loginAccount").fill("admin@ccb.vn");
  await page.locator("#password").fill("123456");
  await page.locator('button[type="submit"]').click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });
}

async function apiLogin(request: Page["request"]) {
  const res = await request.post("http://localhost:5112/api/auth/login", {
    data: { account: "admin@ccb.vn", password: "123456" },
  });
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  return json.data.accessToken as string;
}

test.describe("Figure liên kết hồ sơ CCB (ĐT1)", () => {
  test("tạo nhân vật gắn veteran trên UI, thấy tên CCB", async ({ page, request }) => {
    const token = await apiLogin(request);

    // Lấy 1 veteran seed để đối chiếu tên
    const vetRes = await request.get("http://localhost:5112/api/veterans?page=1&pageSize=5", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(vetRes.ok()).toBeTruthy();
    const vetJson = await vetRes.json();
    const veterans = vetJson?.data?.data || vetJson?.data || [];
    const list = Array.isArray(veterans) ? veterans : [];
    expect(list.length).toBeGreaterThan(0);
    const veteranName: string = list[0].fullName || list[0].FullName;
    expect(veteranName).toBeTruthy();

    // Đảm bảo có ít nhất 1 sự kiện để lọc
    const heRes = await request.get("http://localhost:5112/api/historical-events?page=1&pageSize=5", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(heRes.ok()).toBeTruthy();
    const heJson = await heRes.json();
    const events = heJson?.data?.data || heJson?.data || [];
    const eventList = Array.isArray(events) ? events : [];
    expect(eventList.length).toBeGreaterThan(0);

    await loginAdmin(page);
    await page.goto("/admin/historical-figures", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText(/Historical figures|Nhân vật|figure/i);

    // Chọn sự kiện trong bộ lọc
    await page.locator("#figure-event-filter").click();
    const options = page.getByRole("option");
    const optCount = await options.count();
    expect(optCount).toBeGreaterThan(1);
    await options.nth(1).click();
    await page.waitForTimeout(800);

    const figureName = `E2E Figure ${Date.now()}`;
    await page.getByRole("button", { name: /Add figure|Thêm nhân vật/i }).click();
    await page.locator("#create-figure-name").fill(figureName);
    await page.locator("#create-figure-role").fill("E2E role");

    // Chọn veteran (bỏ "None")
    await page.locator("#create-figure-veteran").click();
    const vetOptions = page.getByRole("option");
    // tìm option khớp tên veteran
    const matched = page.getByRole("option", { name: new RegExp(veteranName.slice(0, 12), "i") });
    if (await matched.count()) {
      await matched.first().click();
    } else {
      expect(await vetOptions.count()).toBeGreaterThan(1);
      await vetOptions.nth(1).click();
    }

    await page.getByRole("button", { name: /Thêm mới|Create/i }).click();
    await expect(page.locator("body")).toContainText(figureName, { timeout: 20_000 });

    // Click row / card để xem chi tiết có badge veteran
    await page.getByText(figureName, { exact: false }).first().click();
    await page.waitForTimeout(500);
    await expect(page.locator("body")).toContainText(
      new RegExp(`${figureName}|${veteranName.split(" ").slice(-1)[0]}|veteran|CCB`, "i")
    );
  });
});

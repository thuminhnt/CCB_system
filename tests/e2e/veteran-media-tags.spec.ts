import { test, expect, type Page } from "@playwright/test";
import path from "path";
import fs from "fs";

async function login(page: Page, account: string) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#loginAccount").fill(account);
  await page.locator("#password").fill("123456");
  await page.locator('button[type="submit"]').click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });
}

test.describe("Veteran shell", () => {
  test("login veteran → /veteran/home + nav registrations/connections", async ({ page }) => {
    await login(page, "veteran@ccb.vn");
    await page.goto("/veteran/home", { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.locator('a[href="/veteran/home"]').first()).toBeVisible();
    await expect(page.locator("body")).toContainText(/Overview|Tổng quan|Veteran|Cựu chiến binh|profile|hồ sơ/i);

    await page.goto("/veteran/registrations", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText(/Event registrations|Đăng ký sự kiện|Browse|events|sự kiện/i);

    await page.goto("/veteran/connections", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText(/connection|Kết nối|comrade|đồng đội|suggestion|gợi ý/i);
  });
});

test.describe("Admin media + tags", () => {
  test("mở /admin/media — thấy thư viện + nút upload", async ({ page }) => {
    await login(page, "admin@ccb.vn");
    await page.goto("/admin/media", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Media library|Thư viện số/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("button", { name: /Upload file|Tải file lên/i })).toBeVisible();
  });

  test("upload 1 ảnh nhỏ vào media library", async ({ page }) => {
    await login(page, "admin@ccb.vn");
    await page.goto("/admin/media", { waitUntil: "networkidle" });

    const tmp = path.join(process.cwd(), "tmp-e2e-pixel.png");
    const b64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    fs.writeFileSync(tmp, Buffer.from(b64, "base64"));

    await page.getByRole("button", { name: /Upload file|Tải file lên/i }).click();
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(tmp);

    const confirm = page.getByRole("button", {
      name: /Upload to library|Tải file vào thư viện|Upload|Tải lên/i,
    });
    if (await confirm.count()) {
      await confirm.first().click();
    }
    await page.waitForTimeout(2000);
    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.locator("body")).not.toContainText(/Cannot reach API/i);

    fs.unlinkSync(tmp);
  });

  test("mở /admin/tags — tạo thẻ mới", async ({ page }) => {
    await login(page, "admin@ccb.vn");
    await page.goto("/admin/tags", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText(/Tags|Thẻ|tag/i);

    const addBtn = page.getByRole("button", { name: /Add tag|Thêm thẻ/i });
    await expect(addBtn).toBeVisible({ timeout: 15_000 });
    await addBtn.click();

    const tagName = `e2e-tag-${Date.now()}`;
    await page.locator("#create-tag-name").fill(tagName);
    await page.locator("#create-tag-type").fill("topic");
    await page.getByRole("button", { name: /Thêm mới|Create/i }).click();
    await expect(page.locator("body")).toContainText(tagName, { timeout: 15_000 });
  });
});

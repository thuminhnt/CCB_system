import { test, expect, type Page } from "@playwright/test";

const PORTAL_ROUTES: { path: string; name: string; expectText?: RegExp }[] = [
  { path: "/", name: "Trang chủ" },
  { path: "/history", name: "Cổng lịch sử", expectText: /History portal|Cổng lịch sử|historical|No matching/i },
  { path: "/library", name: "Thư viện số", expectText: /Digital library|Thư viện|DIGITAL LIBRARY|No published/i },
  { path: "/news", name: "Tin tức", expectText: /News|Tin tức|article/i },
  { path: "/posts", name: "Bài viết" },
  { path: "/community", name: "Cộng đồng" },
  { path: "/events", name: "Sự kiện" },
  { path: "/veterans", name: "Tra cứu CCB" },
  { path: "/search", name: "Tìm kiếm" },
];

async function assertNoFatalPage(page: Page) {
  await expect(page.locator("#root")).toBeVisible();
  // SPA shell must render something beyond empty root
  await expect(page.locator("#root")).not.toBeEmpty();
}

test.describe("Portal sidebar — smoke UI", () => {
  for (const route of PORTAL_ROUTES) {
    test(`mở ${route.name} (${route.path})`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));

      const res = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(res?.ok() || res?.status() === 304).toBeTruthy();
      await assertNoFatalPage(page);

      if (route.expectText) {
        await expect(page.locator("body")).toContainText(route.expectText);
      }

      // Soft: không crash React
      expect(errors.filter((e) => /ChunkLoadError|Minified React error/i.test(e))).toEqual([]);
    });
  }
});

test("Footer links open event registration and the veterans map", async ({ page }) => {
  await page.goto("/history");
  const footer = page.locator("footer.user-footer");
  await expect(footer.getByRole("link", { name: /Đăng ký sự kiện|Event registration|Register for events/i })).toHaveAttribute("href", "/events");
  await expect(footer.getByRole("link", { name: /Bản đồ cộng đồng|Community map/i })).toHaveAttribute("href", "/veterans/map");
});

test.describe("Đăng nhập user + duyệt lịch sử", () => {
  test("login user@ccb.vn rồi vào /history", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await assertNoFatalPage(page);

    await page.locator("#loginAccount").fill("user@ccb.vn");
    await page.locator("#password").fill("123456");
    await page.locator('button[type="submit"]').click();

    // Chờ rời trang login (token lưu + redirect)
    await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });
    await assertNoFatalPage(page);

    await page.goto("/history", { waitUntil: "networkidle" });
    await assertNoFatalPage(page);
    await expect(page.locator("body")).toContainText(/History portal|Cổng lịch sử|historical|No matching/i);

    const historyLink = page.locator('a[href="/history"]').first();
    await expect(historyLink).toBeVisible();
  });
});

test.describe("Admin CMS ĐT2 — shell", () => {
  test("login admin rồi mở /admin/historical-events", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator("#loginAccount").fill("admin@ccb.vn");
    await page.locator("#password").fill("123456");
    await page.locator('button[type="submit"]').click();

    await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });

    await page.goto("/admin/historical-events", { waitUntil: "networkidle" });
    await assertNoFatalPage(page);
    await expect(page.locator("body")).toContainText(/event|sự kiện|historical|admin|list|danh sách|quản/i);
  });
});

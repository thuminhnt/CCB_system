import { test, expect, type Page } from "@playwright/test";

const stamp = Date.now();
const HE_TITLE = `E2E HE ${stamp}`;
const ARTICLE_TITLE = `E2E Article ${stamp}`;

async function loginAdmin(page: Page) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#loginAccount").fill("admin@ccb.vn");
  await page.locator("#password").fill("123456");
  await page.locator('button[type="submit"]').click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });
}

async function createAndPublishHistoricalEvent(page: Page) {
  await page.goto("/admin/historical-events", { waitUntil: "networkidle" });
  await expect(page.locator("#root")).not.toBeEmpty();

  await page.getByRole("button", { name: /Thêm sự kiện|Add event/i }).click();
  await page.locator("#create-he-title").fill(HE_TITLE);
  // Year fields if present
  const yearStart = page.locator("#create-he-yearStart");
  if (await yearStart.count()) {
    await yearStart.fill("1954");
  }
  const overview = page.locator("#create-he-overview");
  if (await overview.count()) {
    await overview.fill("E2E overview for publish flow.");
  }

  await page.getByRole("button", { name: /Thêm mới|Create/i }).click();
  // Wait for dialog to close / list refresh
  await expect(page.locator("#create-he-title")).toHaveCount(0, { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(800);

  // Select the new row by title text
  const row = page.getByText(HE_TITLE, { exact: false }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await page.waitForTimeout(500);

  const publishBtn = page.getByRole("button", { name: /^(Xuất bản|Publish)$/i }).first();
  await expect(publishBtn).toBeVisible({ timeout: 15_000 });
  await publishBtn.click();
  await page.waitForTimeout(1000);

  // Capture slug from link if shown
  const slugLink = page.locator('a[href^="/history/"]').first();
  let slug = "";
  if (await slugLink.count()) {
    const href = await slugLink.getAttribute("href");
    slug = (href || "").replace("/history/", "");
  }
  return slug;
}

async function createAndPublishArticle(page: Page) {
  await page.goto("/admin/articles", { waitUntil: "networkidle" });
  await expect(page.locator("#root")).not.toBeEmpty();

  await page.getByRole("button", { name: /Thêm tin tức|Add news/i }).click();
  await page.locator("#create-article-title").fill(ARTICLE_TITLE);
  const content = page.locator("#create-article-content");
  if (await content.count()) {
    await content.fill("<p>E2E article body for publish checklist.</p>");
  }
  await page.getByRole("button", { name: /Thêm mới|Create/i }).click();
  await page.waitForTimeout(1000);

  const row = page.getByText(ARTICLE_TITLE, { exact: false }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await page.waitForTimeout(500);

  const publishBtn = page.getByRole("button", { name: /^(Xuất bản|Publish)$/i }).first();
  await expect(publishBtn).toBeVisible({ timeout: 15_000 });
  await publishBtn.click();
  await page.waitForTimeout(1000);

  const slugLink = page.locator('a[href*="/"]').filter({ hasText: /\/|slug/i }).first();
  // Prefer explicit news path if present
  const newsLink = page.locator('a[href^="/news/"]').first();
  let slug = "";
  if (await newsLink.count()) {
    slug = ((await newsLink.getAttribute("href")) || "").replace("/news/", "");
  }
  return slug;
}

test.describe("Admin CMS — xuất bản ĐT2", () => {
  test("tạo + xuất bản sự kiện lịch sử, xem /history/:slug", async ({ page }) => {
    await loginAdmin(page);
    const slug = await createAndPublishHistoricalEvent(page);

    // Resolve slug via API if UI did not expose link
    let publicSlug = slug;
    if (!publicSlug) {
      const res = await page.request.get("http://localhost:5112/api/historical-events?search=" + encodeURIComponent(HE_TITLE));
      expect(res.ok()).toBeTruthy();
      const json = await res.json();
      const items = json?.data?.data || json?.data || json || [];
      const list = Array.isArray(items) ? items : items.items || [];
      const found = list.find((x: { title?: string; slug?: string }) =>
        (x.title || "").includes(String(stamp))
      );
      publicSlug = found?.slug || "";
    }
    expect(publicSlug).toBeTruthy();

    await page.goto(`/history/${publicSlug}`, { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.locator("body")).toContainText(new RegExp(String(stamp)));
  });

  test("tạo + xuất bản bài viết, xem /news/:slug", async ({ page }) => {
    await loginAdmin(page);
    const slug = await createAndPublishArticle(page);

    let publicSlug = slug;
    if (!publicSlug) {
      const res = await page.request.get(
        "http://localhost:5112/api/articles?search=" + encodeURIComponent(ARTICLE_TITLE)
      );
      expect(res.ok()).toBeTruthy();
      const json = await res.json();
      const items = json?.data?.data || json?.data || json || [];
      const list = Array.isArray(items) ? items : items.items || [];
      const found = list.find((x: { title?: string; slug?: string }) =>
        (x.title || "").includes(String(stamp))
      );
      publicSlug = found?.slug || "";
    }
    expect(publicSlug).toBeTruthy();

    await page.goto(`/news/${publicSlug}`, { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.locator("body")).toContainText(new RegExp(String(stamp)));
  });
});

test.describe("Phân quyền UI", () => {
  test("user thường không vào được /admin/historical-events", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator("#loginAccount").fill("user@ccb.vn");
    await page.locator("#password").fill("123456");
    await page.locator('button[type="submit"]').click();
    await expect(page).not.toHaveURL(/\/login/, { timeout: 25_000 });

    await page.goto("/admin/historical-events", { waitUntil: "networkidle" });
    // Expect redirect to forbidden/login/home — not stay as admin CMS
    const url = page.url();
    const body = await page.locator("body").innerText();
    const blocked =
      /forbidden|đăng nhập|sign in|login|không có quyền|access denied/i.test(body) ||
      /\/(login|forbidden|$)/.test(url) ||
      !(await page.getByRole("button", { name: /Thêm sự kiện|Add event/i }).count());
    expect(blocked).toBeTruthy();
  });
});

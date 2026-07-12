/**
 * Chụp màn hình Chương 3 — chạy từ tests/e2e:
 * npx playwright test capture-chuong3.spec.ts --project=chromium
 * hoặc: node bằng playwright test config
 */
import { test } from "@playwright/test";
import path from "path";
import fs from "fs";

const OUT = path.resolve(
  __dirname,
  "../../../.cursor/skills/bao-cao-chuyen-de/content/screenshots"
);

test.beforeAll(() => {
  fs.mkdirSync(OUT, { recursive: true });
});

async function shot(page: any, name: string) {
  await page.waitForTimeout(700);
  await page.screenshot({
    path: path.join(OUT, `${name}.png`),
    fullPage: false,
  });
}

test("capture guest screens", async ({ page }) => {
  const routes: [string, string][] = [
    ["khach-trang-chu", "/"],
    ["khach-lich-su", "/history"],
    ["khach-thu-vien", "/library"],
    ["khach-tin-tuc", "/news"],
    ["khach-bai-viet", "/posts"],
    ["khach-cong-dong", "/community"],
    ["khach-su-kien", "/events"],
    ["khach-cuu-chien-binh", "/veterans"],
    ["khach-da-luu", "/saved"],
    ["khach-dang-nhap", "/login"],
  ];
  for (const [name, route] of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    await shot(page, name);
  }
});

test("capture user screens", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#loginAccount").fill("user@ccb.vn");
  await page.locator("#password").fill("123456");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 25_000 });

  const routes: [string, string][] = [
    ["user-ho-so", "/profile"],
    ["user-thong-bao", "/notifications"],
    ["user-da-luu", "/saved"],
    ["user-lich-su", "/history"],
  ];
  for (const [name, route] of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    await shot(page, name);
  }
});

test("capture veteran screens", async ({ page }) => {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.locator("#loginAccount").fill("veteran@ccb.vn");
  await page.locator("#password").fill("123456");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 25_000 });

  const routes: [string, string][] = [
    ["ccb-tong-quan", "/veteran/home"],
    ["ccb-dang-ky", "/veteran/registrations"],
    ["ccb-ket-noi", "/veteran/connections"],
    ["ccb-ho-so", "/profile"],
  ];
  for (const [name, route] of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    await shot(page, name);
  }
});

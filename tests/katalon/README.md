# Katalon — kiểm thử UI cổng lịch sử CCB (ĐT2)

Hướng dẫn chạy **Katalon Studio** trên máy bạn. Cursor không mở được GUI Katalon; bạn Record/Run tại đây, rồi chụp màn cho báo cáo.

## 0. Điều kiện trước khi test

1. Cài [Katalon Studio](https://katalon.com/download) (bản Free đủ dùng).
2. Chạy hệ thống local:
   - API: `CCB_API` → `dotnet run` (port **5112**)
   - Web: `CCB_WEB` → `npm run dev` → **http://localhost:5173**
3. Tài khoản seed:
   | Role | Email | Mật khẩu |
   |------|-------|----------|
   | User | `user@ccb.vn` | `123456` |
   | Veteran | `veteran@ccb.vn` | `123456` |
   | Admin | `admin@ccb.vn` | `123456` |

Selector login thật trong code: `#loginAccount`, `#password`, `button[type="submit"]`.

## 1. Tạo project (1 lần)

1. Mở Katalon Studio → **New Project** → Web UI.
2. Name gợi ý: `CCB_Portal_Katalon`.
3. **Profile** `default` → thêm biến (Project → Settings → Execution → Default / hoặc Profiles):
   - `baseUrl` = `http://localhost:5173`
   - `userEmail` = `user@ccb.vn`
   - `adminEmail` = `admin@ccb.vn`
   - `password` = `123456`

## 2. Cách làm nhanh nhất: Record

1. **Record Web** (nút camera trên toolbar).
2. Nhập URL: `http://localhost:5173/login` → Start.
3. Thao tác tay trên trình duyệt Katalon mở ra, ví dụ TC login:
   - Click / gõ vào ô tài khoản → `user@ccb.vn`
   - Gõ mật khẩu → `123456`
   - Bấm Đăng nhập
   - Chờ về trang chủ (URL **không** còn `/login`)
4. Stop → Save Test Case, ví dụ `TC_AUTH_001_LoginUser`.
5. Mở Object Repository: đổi tên object rõ ràng (`txtLoginAccount`, `txtPassword`, `btnSubmit`).
6. Chạy lại bằng nút **Run** (Chrome). Pass = xanh.

Lặp lại cho từng dòng trong `testcases.csv` (cột *Gợi ý Record*).

## 3. Script mẫu (nếu muốn gõ tay)

Copy nội dung file trong `scripts/` vào Test Case → Script mode. Cần tạo Test Object tương ứng (hoặc dùng `findTestObject` sau khi Record 1 lần rồi chỉnh).

File sẵn:

| File | Mục đích |
|------|----------|
| `scripts/TC_AUTH_001_LoginUser.groovy` | Đăng nhập user |
| `scripts/TC_PORTAL_001_OpenHistory.groovy` | Mở `/history` (khách) |
| `scripts/TC_ADMIN_001_OpenEventsCms.groovy` | Login admin + CMS sự kiện |

## 4. Chụp minh chứng cho báo cáo (như Hiệu)

Với mỗi TC quan trọng (3–6 cái là đủ minh họa):

1. Run → khi Pass, chụp cửa sổ Katalon (bảng log + status Passed).
2. (Tuỳ chọn) chụp luôn màn hình app lúc assert.
3. Đặt tên file: `TC_AUTH_001_pass.png`, …

Sau khi chạy hết bộ trong `testcases.csv`:

1. Điền cột **Thực tế** / **KQ** (Pass/Fail).
2. Đếm Pass/Fail → cập nhật bảng tổng hợp + biểu đồ tròn (Excel).
3. Dán vào Word: *Hình x.x Công cụ Katalon*, *Hình x.x Biểu đồ…*, vài ảnh Run Pass.

## 5. API (Swagger) — không dùng Katalon

Katalon ở đây chỉ UI. API: mở `http://localhost:5112/swagger`, Authorize JWT sau login, gọi vài endpoint ĐT2 (`/api/historical-events/...`, `/api/articles/...`). Chụp 1–2 ảnh cho mục “kiểm thử API”.

## 6. Checklist buổi test

- [ ] API + FE đang chạy
- [ ] Project Katalon + `baseUrl` đúng
- [ ] Record/Run hết dòng `testcases.csv` (hoặc tối thiểu nhóm Auth + Portal + Admin)
- [ ] Cập nhật Pass/Fail trong CSV hoặc Excel
- [ ] Chụp ≥ 1 ảnh tool Katalon + ≥ 3 ảnh TC Pass + 1 biểu đồ tổng hợp

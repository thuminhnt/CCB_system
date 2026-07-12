# Minh chứng kiểm thử — Chương 4 (Đề tài 2)

Nguồn: lần chạy `test_all_apis.ps1` ngày **2026-07-10 23:39:37** tại `http://localhost:5112` (chuẩn hiện tại; lần chạy cũ có thể ghi 5062).  
Chi tiết đầy đủ: `test_results.json`, tổng hợp: `api_test_report.md`.

## 1. Số liệu tổng

| Hạng mục | Giá trị |
|----------|---------|
| Tổng test API | 127 |
| Pass | 127 |
| Fail | 0 |
| Tỷ lệ đạt | 100% |
| Test module lõi ĐT2 (Tags, HistoricalEvents, HistoricalFigures, Articles, Media, Dashboard) | 39/39 |
| Thời gian TB nhóm ĐT2 | 67.3 ms |
| Thời gian max nhóm ĐT2 | 240 ms |

## 2. Bảng case tiêu biểu (dùng cho Bảng 4.1 báo cáo)

| STT | Module | Mô tả | Request | Mong đợi | Thực tế | Pass/Fail | ms |
|-----|--------|-------|---------|----------|---------|-----------|-----|
| 1 | Auth | Đăng nhập admin (seed) | POST /api/auth/login | 200 | 200 | Pass | 3172 |
| 2 | Auth | GET /me không token | GET /api/auth/me | 401 | 401 | Pass | 15 |
| 3 | HistoricalEvents | Tạo sự kiện lịch sử | POST /api/historical-events | 200/201 | 200 | Pass | 235 |
| 4 | HistoricalEvents | Lấy sự kiện theo slug | GET .../slug/... | 200 | 200 | Pass | 87 |
| 5 | HistoricalEvents | Xuất bản sự kiện | PUT .../publish | 200 | 200 | Pass | 41 |
| 6 | Articles | Tạo bài viết | POST /api/articles | 200/201 | 200 | Pass | 240 |
| 7 | Articles | Xuất bản bài viết | PUT .../publish | 200 | 200 | Pass | 44 |
| 8 | Articles | Lấy bài theo slug | GET .../slug/... | 200 | 200 | Pass | 70 |
| 9 | Tags | Tạo thẻ (topic) | POST /api/tags | 200/201 | 200 | Pass | 70 |
| 10 | HistoricalFigures | Tạo nhân vật gắn hồ sơ CCB | POST /api/historical-figures | 200/201 | 200 | Pass | 25 |
| 11 | Media | Danh sách media | GET /api/media | 200 | 200 | Pass | 130 |
| 12 | Dashboard | Thống kê dashboard ĐT2 | GET /api/dashboard/dt2 | 200 | 200 | Pass | 103 |
| 13 | Veterans | Danh sách CCB (public) | GET /api/veterans | 200 | 200 | Pass | 100 |
| 14 | CommunityEvents | Danh sách sự kiện cộng đồng | GET /api/community-events | 200 | 200 | Pass | 107 |
| 15 | Users | User thường gọi /users | GET /api/users | 403 | 403 | Pass | 5 |
| 16 | Cleanup | Xóa sự kiện lịch sử thử | DELETE /api/historical-events/{id} | 200/204 | 200 | Pass | 20 |

## 3. Hiệu năng API (nhóm ĐT2) — dùng cho mục 4.7

| Module | Pass/Tổng | TB (ms) | Max (ms) |
|--------|-----------|---------|----------|
| HistoricalEvents | 10/10 | 91.4 | 235 |
| Articles | 10/10 | 81.3 | 240 |
| Tags | 9/9 | 40.1 | 76 |
| HistoricalFigures | 4/4 | 36.2 | 65 |
| Media | 3/3 | 66.0 | 130 |
| Dashboard | 3/3 | 64.0 | 103 |

Chưa đo Lighthouse frontend trong lần này — ghi nhận là hạn chế / hướng phát triển.

## 4. Ghi chú môi trường

- OS: Windows 11; API: `dotnet run` → `http://localhost:5112`
- DB: PostgreSQL `ccb_system` (port 5433)
- Sửa nhỏ trước khi chạy: `DbSeeder.SeedRegionIdMap` dùng `GroupBy` theo tên region để tránh crash khi DB còn region trùng tên từ lần test trước.

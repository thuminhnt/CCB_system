# UI smoke — portal sidebar & admin ĐT2

> **Ngày:** 2026-07-10  
> **Frontend:** `http://localhost:5173` (Vite)  
> **Backend:** `http://localhost:5112`  
> **Phương pháp:** HTTP smoke — tải shell SPA (`id="root"`) cho từng route; xác minh API public phục vụ dữ liệu trang.

## Kết quả route (14/14 Pass)

| STT | Route | Status | Có `#root` | Pass/Fail | Ghi chú |
|-----|-------|--------|------------|-----------|---------|
| 1 | `/` | 200 | Có | Pass | Trang chủ portal |
| 2 | `/history` | 200 | Có | Pass | Cổng lịch sử / timeline |
| 3 | `/library` | 200 | Có | Pass | Thư viện số |
| 4 | `/news` | 200 | Có | Pass | Tin tức |
| 5 | `/posts` | 200 | Có | Pass | Bài viết cộng đồng |
| 6 | `/community` | 200 | Có | Pass | Kêu gọi cộng đồng |
| 7 | `/events` | 200 | Có | Pass | Sự kiện cộng đồng |
| 8 | `/veterans` | 200 | Có | Pass | Tra cứu CCB |
| 9 | `/search` | 200 | Có | Pass | Tìm kiếm |
| 10 | `/login` | 200 | Có | Pass | Đăng nhập |
| 11 | `/admin/dashboard` | 200 | Có | Pass | Shell admin (auth UI) |
| 12 | `/admin/historical-events` | 200 | Có | Pass | CMS sự kiện |
| 13 | `/admin/articles` | 200 | Có | Pass | CMS bài viết |
| 14 | `/admin/media` | 200 | Có | Pass | Media |

File thô: `tests/ui_smoke_results.json`.

## API public phục vụ UI (cùng phiên)

| Endpoint | Status | Pass/Fail |
|----------|--------|-----------|
| GET /api/historical-events | 200 | Pass |
| GET /api/articles | 200 | Pass |
| GET /api/veterans | 200 | Pass |
| GET /api/community-events | 200 | Pass |
| GET /api/media | 200 | Pass |
| GET /api/tags | 200 | Pass |

## Hạn chế phương pháp

Đây là smoke HTTP (shell SPA + API), **không** thay thế E2E Playwright (click, form, console). Chưa đo Lighthouse. Phù hợp minh chứng “route tải được + API trả dữ liệu” cho Chương 4.

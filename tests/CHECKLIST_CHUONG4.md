# Checklist kiểm thử — Chương 4 (ĐT2)

Cập nhật: **2026-07-11 ~01:30**  
Môi trường chuẩn: API `http://localhost:5112` · FE `http://localhost:5173` · Preview Lighthouse `http://127.0.0.1:4173`

## A. Môi trường

| # | Hạng mục | Trạng thái | Minh chứng |
|---|----------|------------|------------|
| A1 | API lắng nghe cổng 5112 | ✅ | `launchSettings` + `.env` |
| A2 | Frontend Vite 5173 | ✅ | E2E |
| A3 | PostgreSQL seed | ✅ | Login admin/user/veteran |
| A4 | Thống nhất cổng 5112 | ✅ | Script/docs |

## B. API integration

| # | Hạng mục | Trạng thái | Minh chứng |
|---|----------|------------|------------|
| B1–B5 | Suite API trên 5112 | ✅ **127/127** | `test_results.json` 11/07/2026 00:24 |

## C. UI smoke HTTP

| # | Hạng mục | Trạng thái |
|---|----------|------------|
| C1 | 14 route shell SPA | ✅ 14/14 |

## D. UI E2E Playwright

| # | Hạng mục | Trạng thái | Spec |
|---|----------|------------|------|
| D1 | 9 route sidebar portal | ✅ | `portal-smoke.spec.ts` |
| D2 | Login user → `/history` | ✅ | `portal-smoke.spec.ts` |
| D3 | Login admin → CMS HE | ✅ | `portal-smoke.spec.ts` |
| D4 | Tạo+xuất bản sự kiện → public slug | ✅ | `admin-publish.spec.ts` |
| D5 | Tạo+xuất bản bài viết → public slug | ✅ | `admin-publish.spec.ts` |
| D6 | User bị chặn CMS | ✅ | `admin-publish.spec.ts` |
| D7 | Upload media qua UI | ✅ | `veteran-media-tags.spec.ts` |
| D8 | Tạo thẻ (tags) qua UI | ✅ | `veteran-media-tags.spec.ts` |
| D8b | Gán figure / liên kết ĐT1 qua UI | ✅ | `figure-veteran-link.spec.ts` (Pass ~8.6s) |
| D9 | Veteran shell home/registrations/connections | ✅ | `veteran-media-tags.spec.ts` |
| D10 | Lighthouse production preview | ✅ | `lighthouse_chuong4.md` |

**E2E tổng (4 file):** portal + admin-publish + veteran-media-tags + figure-veteran-link — lần chạy riêng từng file đều Pass.

## E. Báo cáo

| # | Hạng mục | Trạng thái |
|---|----------|------------|
| E1 | Draft Ch.4 + apply_chapters (API) | ✅ |
| E2 | Bổ sung Lighthouse + E2E vào prose Ch.4 | ✅ | `05-chuong-4` + `apply_chapters` |
| E3 | Sync Word | ⚠️ | File chính đang mở → đã ghi `NguyenTranMinhThu_BCCĐ_chuong4_synced.docx`. Đóng Word rồi chạy lại `sync_chuong4_word.py all` hoặc copy đè file chính. |

## Tổng kết

Đủ minh chứng chức năng + hiệu năng FE cho Ch.4 (API 127/127, E2E gồm gán figure↔veteran). Còn lại: đóng Word và đồng bộ file chính.

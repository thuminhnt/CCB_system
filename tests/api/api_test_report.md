# Báo cáo kiểm thử API — Cổng thông tin lịch sử số (CCB)

> **Ngày thực hiện:** 2026-07-11 00:24:10  
> **Môi trường:** Development (`http://localhost:5112`)  
> **Database:** PostgreSQL (`ccb_system`, port 5433)  
> **Framework:** ASP.NET Core (.NET 10) + Entity Framework Core  
> **Phương pháp:** Integration test HTTP — `tests/api/test_all_apis.ps1`  
> **Tài khoản seed:** `admin@ccb.vn` / `veteran@ccb.vn` / `user@ccb.vn` (mật khẩu `123456`)

---

## Tổng quan kết quả (lần chạy này)

| Chỉ số | Giá trị |
|--------|---------|
| Tổng test | **127** |
| Pass | **127** |
| Fail | **0** |
| Tỷ lệ đạt | **100%** |

**File kết quả:** `tests/api/test_results.json` — timestamp `2026-07-10 23:39:37`

---

## Phân nhóm theo module

| Module | Pass/Tổng | TB (ms) | Max (ms) | Ghi chú |
|--------|-----------|---------|----------|---------|
| Auth | 13/13 | 774.9 | 4031 | Login/forgot có latency cao hơn (hash + mail) |
| Users | 8/8 | 33.9 | 100 | Gồm 401/403 |
| Regions | 6/6 | 42.3 | 103 | |
| MilitaryUnits | 5/5 | 48.2 | 120 | |
| HistoricalPeriods | 5/5 | 36.0 | 50 | |
| Veterans | 13/13 | 60.2 | 168 | Public list + admin CRUD |
| ServiceHistory | 4/4 | 42.2 | 97 | |
| **Tags** | **9/9** | **40.1** | **76** | **ĐT2** |
| **HistoricalEvents** | **10/10** | **91.4** | **235** | **ĐT2** |
| **HistoricalFigures** | **4/4** | **36.2** | **65** | **ĐT2** |
| **Articles** | **10/10** | **81.3** | **240** | **ĐT2** |
| CommunityEvents | 9/9 | 65.8 | 123 | |
| EventRegistrations | 2/2 | 25.0 | 50 | |
| VeteranConnections | 5/5 | 63.4 | 151 | |
| **Media** | **3/3** | **66.0** | **130** | **ĐT2** |
| **Dashboard** | **3/3** | **64.0** | **103** | Gồm `GET /api/dashboard/dt2` |
| AuditLogs | 5/5 | 37.6 | 87 | |
| Cleanup | 13/13 | 34.5 | 104 | 409 khi còn ràng buộc FK (period/region) — đúng kỳ vọng |

### Nhóm lõi Đề tài 2

Modules: Tags, HistoricalEvents, HistoricalFigures, Articles, Media, Dashboard.

| Chỉ số ĐT2 | Giá trị |
|------------|---------|
| Số test | **39/39** Pass |
| Thời gian TB | **67.3 ms** |
| Thời gian max | **240 ms** (Create article) |

---

## Lịch sử (tham chiếu)

| Lần chạy | Tổng | Pass | Fail | Ghi chú |
|----------|------|------|------|---------|
| 2026-05-22 | 128 | 128 | 0 | Báo cáo cũ trong repo |
| **2026-07-10 23:39:37** | **127** | **127** | **0** | Lần chạy xác minh cho Chương 4 |

---

## Minh chứng cho báo cáo chuyên đề

Xem `chuong4-minh-chung.md` (16 case tiêu biểu + số liệu dùng cho Bảng 4.1 / 4.4 / 4.7).

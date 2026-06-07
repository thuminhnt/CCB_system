# LIST FEATURES — CCB System

Tài liệu tổng hợp chức năng theo **đề tài 1 / đề tài 2**, trạng thái triển khai, và **backlog admin** để phân công.

> Tham chiếu: `doc/PROJECT_SPEC.md`, đề cương (`chuyende.txt`), code thực tế `CCB_WEB` + `CCB_API`.

---

## Phân vai đề tài

| Khái niệm | Thuộc đề tài | Ghi chú |
|-----------|--------------|---------|
| **Admin CRUD** (users, CCB, sự kiện cộng đồng, kết nối, danh mục) | **Đề tài 1** | Quản lý lõi cộng đồng CCB |
| **Role `veteran`** (hồ sơ CCB, đăng ký sự kiện, kết nối đồng đội) | **Đề tài 1** | **Không** thuộc đề tài 2 |
| **Admin CMS** (historical events, figures, articles, tags) | **Đề tài 2** | Quản trị nội dung lịch sử số |
| **Cổng public** (landing, history slug, news, library, search) | **Đề tài 2** | Hiển thị nội dung đã publish |
| **Shared** (auth, profile, notification, upload, audit) | **Cả hai** | Dùng chung — xem `PROJECT_SPEC` §1 |

**Veteran = đề tài 1.** Đề tài 2 *khai thác* dữ liệu CCB/hoạt động từ ĐT1 (vd. `historical_figures.veteran_id`) nhưng **không** thay thế phân hệ quản lý & portal veteran.

---

## Làm đề tài 2 khi admin chưa xong hết?

**Có — vẫn làm ĐT2 được**, vì phần admin **ĐT2 đã có** (historical-events, historical-figures, articles, tags, dashboard DT2). Public ĐT2 (landing, history, news) chỉ cần API publish + slug — **không phụ thuộc** connections / audit / media library.

| Admin còn thiếu (ĐT1) | Có chặn ĐT2? |
|------------------------|--------------|
| Connections, audit logs, media library | **Không** — làm song song hoặc giao người khác |
| Gợi ý kết nối, timeline dashboard | **Không** — nâng cao ĐT1 |
| Veteran portal (đăng ký sự kiện, kết nối) | **Không chặn CMS/public ĐT2** — nhưng demo liên thông ĐT1–ĐT2 đẹp hơn nếu có sự kiện cộng đồng + bài viết link nhau |

---

## 1. Shared / Core

| Chức năng | Backend | Frontend | Ghi chú |
|-----------|---------|----------|---------|
| Auth: register, login, JWT | ✅ | ✅ | Forgot/reset password ✅ |
| Profile cá nhân | ✅ | ✅ | `/admin/profile`, veteran block CCB |
| Forbidden (thiếu quyền) | — | ✅ | `/forbidden` |
| Roles: admin, veteran, user | ✅ | ✅ | Spec gọi `public` → code dùng `user` |
| Notification | ✅ | ✅ | Header dropdown, không sidebar |
| Audit log (ghi DB) | ✅ | ❌ | Chưa UI admin |
| Media upload (rải rác) | ✅ | ⚠️ | Upload trong form; **chưa** thư viện `/admin/media` |
| Pagination + search list | ✅ | ✅ | Kit CRUD admin |

---

## 2. Admin — đã xong (2026-06)

| # | Trang / route | ĐT | Trạng thái |
|---|---------------|-----|------------|
| A1 | `/admin/dashboard` | 1+2 | ✅ Stats DT1/DT2 + bản đồ phân bố tỉnh |
| A2 | `/admin/users` (+ dialog CCB, service history) | 1 | ✅ Gộp quản lý veteran (không page `/admin/veterans` riêng) |
| A3 | `/admin/tags` | 2 | ✅ |
| A4 | `/admin/periods` | 1 | ✅ |
| A5 | `/admin/units` | 1 | ✅ |
| A6 | `/admin/regions` | 1 | ✅ |
| A7 | `/admin/community-events` | 1 | ✅ |
| A8 | `/admin/event-registrations` | 1 | ✅ |
| A9 | `/admin/historical-events` | 2 | ✅ + publish |
| A10 | `/admin/historical-figures` | 2 | ✅ + link veteran |
| A11 | `/admin/articles` | 2 | ✅ + publish/unpublish |
| A12 | `/admin/profile` | Shared | ✅ Cross-role |
| A13 | `/admin/notifications` | Shared | ✅ Vào qua header View all |

---

## 3. Admin — còn thiếu (phân công)

Ưu tiên **cao → thấp**. Backend/API ghi ✅ nếu đã có — người nhận chủ yếu làm **frontend page**.

### 3.1 Đề tài 1 — bắt buộc / nên có

| # | Feature | Route đề xuất | API backend | Frontend | Mô tả ngắn | Ưu tiên |
|---|---------|-----------------|-------------|----------|------------|---------|
| B1 | **Quản lý kết nối CCB** | `/admin/connections` | ✅ `VeteranConnectionsController` | ❌ | List pending/accepted/rejected; duyệt/từ chối | **Cao** |
| B2 | **Thư viện media** | `/admin/media` | ✅ `MediaController` | ❌ | Upload, list, xóa, filter theo entity; thay upload rải rác | **Cao** |
| B3 | **Audit logs** | `/admin/audit-logs` | ✅ `AuditLogsController` | ❌ | Read-only table: user, action, entity, thời gian | Trung bình |
| B4 | **Timeline hoạt động CCB** | (widget dashboard) | ✅ (dashboard community) | ⚠️ | Component `ActivityTimeline` có — **chưa gắn** `DashboardPage` | Trung bình |
| B5 | **Trang CCB riêng** (tuỳ chọn) | `/admin/veterans` | ✅ | ⚠️ | Hiện gộp trong Users — tách page nếu báo cáo cần tách rõ | Thấp |

### 3.2 Đề tài 1 — nâng cao (đề cương §2.2)

| # | Feature | API | Frontend | Ghi chú |
|---|---------|-----|----------|---------|
| C1 | Gợi ý kết nối CCB | ✅ suggestions endpoint | ❌ | Theo unit/region/period |
| C2 | Bản đồ marker CCB chi tiết | ✅ `/api/veterans/map` | ⚠️ | Dashboard có map tỉnh; chưa map marker từng CCB public |
| C3 | Refresh token flow hoàn chỉnh | ⚠️ | ⚠️ | Kiểm tra lại spec JWT |

### 3.3 Đề tài 2 — admin CMS (phần còn lại)

| # | Feature | Route | Trạng thái | Ghi chú |
|---|---------|-------|------------|---------|
| D1 | Gán media vào article/event qua UI thư viện | — | ❌ | Phụ thuộc **B2** |
| D2 | Related content (gợi ý bài/sự kiện liên quan) | — | ❌ | API spec có; chưa UI |
| D3 | Gán tag lên historical event (nếu chưa đủ) | trong form event | ⚠️ | Kiểm tra form hiện tại |

---

## 4. Đề tài 1 — Veteran & public (chưa làm / sơ khai)

| Chức năng | Route / vị trí | Trạng thái |
|----------|----------------|------------|
| Portal veteran: sửa hồ sơ CCB | `/admin/profile` | ✅ |
| Đăng ký / hủy sự kiện cộng đồng | `/user/...` hoặc `/events/:id` | ❌ |
| Tạo / chấp nhận kết nối CCB | veteran UI | ❌ |
| Danh sách + chi tiết CCB (public) | `/veterans`, `/veterans/:id` | ❌ |
| Bản đồ CCB (public) | `/veterans/map` | ❌ |
| Sự kiện cộng đồng (public list/detail) | `/events` | ❌ |

> Shell `/user/*` (explore, history, library) — **UI khung**, chưa nối API thật.

---

## 5. Đề tài 2 — Public (cổng lịch sử số)

| Chức năng | Route | Trạng thái |
|----------|-------|------------|
| Landing trang chủ | `/` | ⚠️ UI có, mock content |
| History list + timeline | `/user/history` hoặc `/history` | ⚠️ Khung |
| Landing sự kiện lịch sử (slug) | `/history/:slug` | ❌ |
| News list + detail slug | `/news`, `/news/:slug` | ❌ |
| Search toàn hệ thống | `/search` | ❌ |
| SEO / Open Graph | — | ❌ |

---

## 6. Frontend routes — thực tế vs mục tiêu

### Đã có route

```
/login
/forbidden
/admin/dashboard, /admin/users, /admin/tags, /admin/periods, /admin/units,
/admin/regions, /admin/community-events, /admin/event-registrations,
/admin/historical-events, /admin/historical-figures, /admin/articles,
/admin/profile, /admin/notifications
/user/explore, /user/history, /user/library, /user/notifications
/  (LandingPage)
```

### Chưa có route (cần làm)

```
/admin/connections      ← B1
/admin/media            ← B2
/admin/audit-logs       ← B3
/veterans, /veterans/:id, /veterans/map
/events, /events/:id
/history/:slug
/news, /news/:slug
/search
```

---

## 7. Non-functional

- Bảo mật dữ liệu cá nhân, RBAC — ⚠️ đang làm dần
- Responsive — ⚠️ admin OK; user/landing cần hoàn thiện
- SEO slug — backend ✅; public pages ❌
- i18n — ⚠️ admin OK; user/landing còn hard-code
- Pagination chuẩn — ✅ admin CRUD

---

## 8. Gợi ý phân công nhanh

| Người / nhóm | Gói việc |
|--------------|-----------|
| **A — Admin ĐT1 nốt** | B1 connections, B2 media, B3 audit |
| **B — Veteran portal (ĐT1)** | Đăng ký sự kiện, kết nối CCB, (tùy) tách `/admin/veterans` |
| **C — Public ĐT2** | `/history/:slug`, `/news`, landing API, search |
| **D — Nâng cao** | C1 gợi ý kết nối, B4 timeline dashboard, SEO |

Cập nhật file này khi xong từng mục (đổi ❌ → ✅).

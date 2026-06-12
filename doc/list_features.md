# LIST FEATURES — CCB System

Tài liệu tổng hợp chức năng theo **đề tài 1 / đề tài 2**, trạng thái triển khai, và **backlog** còn lại.

> Tham chiếu: `doc/PROJECT_SPEC.md`, đề cương (`chuyende.txt`), `doc/frontend/RULES_FRONTEND.md`, `doc/PHAN_TICH_DE_CUONG_VS_CODE.md` §10.9, code `CCB_WEB` + `CCB_API`.  
> **Vi phạm RULES (audit):** [`doc/frontend/FRONTEND_RULES_AUDIT.md`](frontend/FRONTEND_RULES_AUDIT.md)

---

## Tóm tắt trạng thái (2026-06-07, sau Phase A–D + R2/R3/R5/R6)

| Phạm vi | Trạng thái |
|---------|------------|
| **Admin lõi (A1–A16)** | ✅ **Xong** |
| **Admin nâng cao (Phase A/B)** | ✅ **Xong** — timeline, suggestions, map markers, tags, related, media picker, connections create, registrations/figures dropdown thống nhất |
| **User shell (Phase C)** | ✅ **Xong** — explore, history/library MVP, profile `/profile`, sidebar wired, **`/user/connections`** |
| **Veteran portal (Phase E)** | ✅ **Xong** — service history + đăng ký sự kiện trên `/profile`; feature cards có link |
| **Public portal (Phase D)** | ✅ **Xong** — slug pages, search, veterans (+ filter), events, map, landing API, SEO partial |
| **Auth C3 (refresh token)** | ✅ **Xong** — `POST /api/auth/refresh` + FE interceptor |
| **Backlog còn lại** | ⚠️ chủ yếu **R1** (landing i18n) + **R4/B5** tuỳ chọn — xem §10 |

**UX admin (B2.1):** `/admin/event-registrations` và `/admin/historical-figures` dùng **một dropdown** (“Tất cả sự kiện” + filter) — không còn toggle “Theo sự kiện / Tất cả”.

---

## Phân vai đề tài

| Khái niệm | Thuộc đề tài | Ghi chú |
|-----------|--------------|---------|
| **Admin CRUD** (users, CCB, sự kiện cộng đồng, kết nối, danh mục) | **Đề tài 1** | Quản lý lõi cộng đồng CCB |
| **Role `veteran`** (hồ sơ CCB, đăng ký sự kiện, kết nối đồng đội) | **Đề tài 1** | **Không** thuộc đề tài 2 |
| **Admin CMS** (historical events, figures, articles, tags) | **Đề tài 2** | Quản trị nội dung lịch sử số |
| **Cổng public** (landing, history slug, news, library, search) | **Đề tài 2** | Hiển thị nội dung đã publish |
| **Shared** (auth, profile, notification, upload, audit) | **Cả hai** | Dùng chung — xem `PROJECT_SPEC` §1 |

---

## 1. Shared / Core

| Chức năng | Backend | Frontend | Ghi chú |
|-----------|---------|----------|---------|
| Auth: register, login, JWT, refresh token | ✅ | ✅ | Forgot/reset password ✅; C3 refresh ✅ |
| Profile cá nhân | ✅ | ✅ | `/profile` cross-role |
| Forbidden (thiếu quyền) | — | ✅ | `/forbidden` |
| Roles: admin, veteran, user | ✅ | ✅ | Spec gọi `public` → code dùng `user` |
| Notification | ✅ | ✅ | Header dropdown + `/notifications` |
| Audit log (ghi DB + xem) | ✅ | ✅ | `/admin/audit-logs` |
| Media upload + thư viện | ✅ | ✅ | `MediaPickerDialog` + `/admin/media` |
| Pagination + search list | ✅ | ✅ | Kit CRUD admin — `RULES §4.1` |

---

## 2. Admin — đã xong (A1–A16 + Phase A/B)

| # | Trang / route | ĐT | Trạng thái |
|---|---------------|-----|------------|
| A1 | `/admin/dashboard` | 1+2 | ✅ Stats + map tỉnh + activity timeline + map markers |
| A2 | `/admin/users` (+ tab CCB, service history, suggestions) | 1 | ✅ |
| A3 | `/admin/tags` | 2 | ✅ |
| A4 | `/admin/periods` | 1 | ✅ |
| A5 | `/admin/units` | 1 | ✅ |
| A6 | `/admin/regions` | 1 | ✅ |
| A7 | `/admin/community-events` | 1 | ✅ + MediaPicker |
| A8 | `/admin/event-registrations` | 1 | ✅ Dropdown “Tất cả sự kiện” + filter (B2.1) |
| A9 | `/admin/historical-events` | 2 | ✅ + publish + tags |
| A10 | `/admin/historical-figures` | 2 | ✅ + veteranId + dropdown filter (B2.1) |
| A11 | `/admin/articles` | 2 | ✅ + publish + related + MediaPicker |
| A12 | `/profile` | Shared | ✅ Cross-role |
| A13 | `/notifications` | Shared | ✅ |
| A14 | `/admin/connections` | 1 | ✅ + create dialog |
| A15 | `/admin/media` | Shared | ✅ |
| A16 | `/admin/audit-logs` | Shared | ✅ |

**Admin nâng cao (Phase A/B) — đã xong:**

| ID | Mục | Trạng thái |
|----|-----|------------|
| B4 | Activity timeline dashboard | ✅ |
| C1 | Gợi ý kết nối (`ConnectionSuggestionsPanel`) | ✅ |
| C2 | Map marker CCB (dashboard panel + public `/veterans/map`) | ✅ |
| D1 | Media picker gắn entity | ✅ |
| D2 | Related content UI | ✅ |
| D3 | Tags trên historical events (+ articles) | ✅ |
| B2/B3/B2.1 | Registrations & figures list toàn cục, dropdown thống nhất | ✅ |
| C3 | Refresh token (backend + FE interceptor) | ✅ |

---

## 3. Backlog — còn lại

### 3.1 Tuỳ chọn / chưa làm

| ID | Mục | Trạng thái | Ghi chú |
|----|-----|------------|---------|
| B5 / R4 | Trang `/admin/veterans` riêng | ⚠️ Tuỳ chọn | Redirect → `/admin/users` + tab CCB — đủ dùng cho demo |
| R1 | Landing i18n đầy đủ | ⚠️ | Hero/stats/features hard-code VI — xem §5, §10 |

**Đã xong (không còn trong backlog):** C3 refresh token ✅; veteran connections UI ✅ (`/user/connections`); filter public `/veterans` ✅.

### 3.2 Frontend — kỹ thuật (tránh lỗi đã gặp)

| Chủ đề | Quy tắc |
|--------|---------|
| Filter dropdown | `filterOptions` **không** chứa `"all"` — `TableToolbar` tự thêm — `RULES §9.3` |
| Event filter (registrations/figures) | Một dropdown: `__all__` = tất cả; chọn event = filter — **không** toggle riêng |
| Media upload | Import `@/shared/media/mediaService` |

---

## 4. Đề tài 1 — Veteran & public

| Chức năng | Route | Trạng thái | Ghi chú |
|----------|-------|------------|---------|
| Portal veteran: sửa hồ sơ CCB | `/profile` | ✅ | |
| Đăng ký sự kiện cộng đồng | `/user/explore`, `/events/:id` | ✅ | `registerForCommunityEvent` |
| Tạo / chấp nhận kết nối CCB (veteran UI) | `/user/connections` | ✅ | Gợi ý, gửi, chấp nhận/từ chối; admin `/admin/connections` ✅ |
| Quá trình phục vụ (veteran self-service) | `/profile` | ✅ | `ServiceHistoryDialog` — CRUD qua API veteran role |
| Theo dõi đăng ký sự kiện (veteran) | `/profile` | ✅ | `GET /api/veterans/{id}/registrations` → panel |
| Danh sách + chi tiết CCB (public) | `/veterans`, `/veterans/:id` | ✅ | Filter đơn vị / khu vực / giai đoạn (dropdown URL query) |
| Bản đồ CCB (public) | `/veterans/map` | ✅ | |
| Sự kiện cộng đồng (public) | `/events`, `/events/:id` | ✅ | |

---

## 5. Đề tài 2 — Public (cổng lịch sử số)

| Chức năng | Route | Trạng thái | Ghi chú |
|----------|-------|------------|---------|
| Landing trang chủ | `/` | ⚠️ | API sections ✅; hero/stats hard-code VI |
| History slug | `/history/:slug` | ✅ | |
| User history MVP | `/user/history` | ✅ | Link → public slug |
| News list + detail | `/news`, `/news/:slug` | ✅ | |
| Search toàn hệ thống | `/search` | ✅ | |
| User library MVP | `/user/library` | ✅ | |
| SEO / Open Graph | slug pages | ✅ | `PageMeta` |

---

## 6. Frontend routes — thực tế

### Public + auth

```
/login, /forbidden, /profile, /notifications
/  (LandingPage — API + mock fallback)
/history/:slug
/news, /news/:slug
/search
/veterans, /veterans/:id, /veterans/map
/events, /events/:id
```

### User shell (cập nhật routing 2026-06)

```
/  /history  /library  /story  /news  /search  /veterans  /events   (UserLayout — không bắt buộc login)
/user/hub   (auth — role user)
/veteran/home, /veteran/registrations, /veteran/connections   (auth — role veteran)
```

Chi tiết gap dữ liệu FE: [`doc/frontend/user/user_data_coverage_audit.md`](frontend/user/user_data_coverage_audit.md).

### Admin

```
/admin/dashboard, /admin/users, /admin/tags, /admin/periods, /admin/units,
/admin/regions, /admin/community-events, /admin/event-registrations,
/admin/connections, /admin/historical-events, /admin/historical-figures,
/admin/articles, /admin/media, /admin/audit-logs
/admin/veterans  → redirect /admin/users
/admin/profile   → redirect /profile
```

---

## 7. Non-functional

| Hạng mục | Trạng thái |
|----------|------------|
| Bảo mật dữ liệu cá nhân, RBAC | ✅ | JWT + refresh token rotate; role guard FE/BE |
| Responsive | ⚠️ admin OK; public cần hoàn thiện dần |
| SEO slug | ✅ public slug pages |
| i18n | ⚠️ admin + public keys OK; landing hero partial |
| Pagination chuẩn | ✅ admin CRUD |

---

## 8. Gợi ý phân công (cập nhật sau R2/R3/R5/R6)

| Người / nhóm | Gói việc | Mục |
|--------------|-----------|-----|
| **Đề tài 2 / public** | Landing i18n đầy đủ (hero, stats, features) | R1 — §10 |
| **Tuỳ chọn product** | Trang `/admin/veterans` riêng (tách khỏi users) | R4 / B5 — §10 |
| **Veteran / user portal** | Phase E — profile service history + participation; home feature links | ✅ xong |

**Đã xong (không giao lại):** Phase A–D; R2 connections; R3 refresh; R5 filter veterans; R6 routing note (`PHAN_TICH` §10.6, §10.9).

---

## 9. Checklist khi nhận task mới

1. Đọc `doc/frontend/RULES_FRONTEND.md` (§4.1, §9.3 filter, §9.1 toast).
2. **User/veteran portal:** đối chiếu field API ↔ UI — [`doc/frontend/user/user_data_coverage_audit.md`](frontend/user/user_data_coverage_audit.md).
3. Đối chiếu API Swagger / `CCB_API/tests/api/test_all_apis.ps1`.
4. Cập nhật mục tương ứng trong file này + `PHAN_TICH` §10.9.
5. `npm run build` + test tay trên browser.

---

## 10. Backlog chi tiết (đồng bộ PHAN_TICH §10.9)

| ID | Hạng mục | Ghi chú |
|----|----------|---------|
| R1 | Landing i18n đầy đủ | Hero, stats, features trong `LandingPage.tsx` |
| ~~R2~~ | ~~Veteran self-service connections~~ | ✅ `/user/connections` |
| ~~R3~~ | ~~Refresh token (C3)~~ | ✅ `POST /api/auth/refresh` + FE interceptor |
| R4 | `/admin/veterans` page riêng | Tuỳ chọn product |
| ~~R5~~ | ~~Filter unit/region/period trên `/veterans` public~~ | ✅ Dropdown trên `VeteransListPage` |
| ~~R6~~ | ~~`PROJECT_SPEC.md` §6 routing note~~ | ✅ Bảng routing thực tế |

Cập nhật file này khi xong từng mục.

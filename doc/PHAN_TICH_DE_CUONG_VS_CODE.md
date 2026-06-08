# Phân tích đề cương vs code — CCB System

> **Ngày phân tích:** 2026-06-07  
> **Branch / commit tham chiếu:** `main` @ `3042f26`  
> **Kế hoạch sửa code:** **§10** (Phase A → D, checklist, file cụ thể)  
> **Nguồn nghiệp vụ:** [`doc/chuyende.txt`](chuyende.txt)  
> **Nguồn kỹ thuật:** [`doc/PROJECT_SPEC.md`](PROJECT_SPEC.md), [`doc/list_features.md`](list_features.md)  
> **Quy ước code:** [`doc/folder_structure.md`](folder_structure.md), [`doc/frontend/RULES_FRONTEND.md`](frontend/RULES_FRONTEND.md)

Tài liệu này **không thay thế** `chuyende.txt`, `PROJECT_SPEC.md` hay `list_features.md`. Mục tiêu: giải thích vì sao một số chức năng (đặc biệt **admin**) cảm giác **kỳ / lệch đề cương**, đối chiếu yêu cầu với backend + frontend thực tế, và đề xuất hướng build tiếp.

---

## 1. Tóm tắt điều hành

Theo [`chuyende.txt`](chuyende.txt), dự án là **một hệ thống web tích hợp hai phân hệ**:

| Phân hệ | Vai trò |
|---------|---------|
| **Đề tài 1 (ĐT1)** | Quản lý lõi: thông tin CCB, kết nối cộng đồng, hoạt động (sự kiện, đăng ký) |
| **Đề tài 2 (ĐT2)** | Cổng lịch sử số + CMS: landing page sự kiện lịch sử, bài viết, media, SEO |
| **Shared (§4 đề cương)** | Auth, phân quyền, upload, notification, audit log, DB/API chung |

**Kết luận ngắn (cập nhật sau Phase A–D + R2/R3/R5/R6):** Backend và admin CRUD **lõi + nâng cao** đã triển khai. Portal veteran **Phase E** bổ sung quá trình phục vụ + theo dõi đăng ký trên `/profile`. Backlog nhỏ: R1, R4/B5 (§10.9).

| Trạng thái | Nội dung |
|------------|----------|
| ✅ Đã xong | Sidebar nhóm ĐT1/ĐT2/Shared; timeline dashboard; tags; veteranId figures; suggestions; related content; media picker; connections create; map marker; user shell; public routes; landing nối API; refresh token; `/user/connections`; filter `/veterans` public |
| ⚠️ Một phần | Landing i18n (hero/stats hard-code VI); `/user/library` MVP |
| 📋 Backlog | R1 landing i18n; R4/B5 page `/admin/veterans` riêng (tuỳ chọn) |

**Ghi chú UX admin (B2.1):** Registrations và Historical figures dùng **một dropdown sự kiện** — option “Tất cả sự kiện” + filter theo event — **không** còn toggle “Theo sự kiện / Tất cả”.

### Bảng tổng quan (snapshot sau Phase D)

| | Đúng hướng | Thiếu / chưa nối | Kỳ / cần tái cấu trúc tư duy |
|--|------------|------------------|------------------------------|
| **Admin CRUD** | Users + tab CCB, danh mục, events, articles, media, audit, tags trên form | Filter CCB nâng cao trên Users (unit/region) | Veteran gộp Users (chủ ý); registrations/figures: dropdown thống nhất ✅ |
| **Admin nâng cao** | Dashboard stats, map tỉnh, timeline, suggestions panel, map markers panel, refresh token | — | — |
| **Liên thông ĐT1↔ĐT2** | articles FK, figures veteranId, related UI, media picker | — | Landing i18n partial |
| **User / public** | `/user/explore`, history/library, `/profile`, `/user/connections`, public slug pages, search, đăng ký sự kiện, filter `/veterans` | Phase E: service history + đăng ký trên profile | Spec role `public` vs `user` |

---

## 2. Bản đồ phân hệ theo đề cương

```mermaid
flowchart TB
  subgraph shared [Shared chuyende §4]
    Auth[Auth RBAC]
    Media[Media Upload]
    Notif[Notifications]
    Audit[Audit Log]
  end
  subgraph dt1 [De_tai_1 CCB community]
    Vet[Veterans ServiceHistory]
    Conn[Connections]
    CEvt[Community Events Registrations]
    Search1[Veteran Search Map]
  end
  subgraph dt2 [De_tai_2 History portal CMS]
    HEvt[Historical Events Figures]
    Art[Articles Tags]
    Pub[Public slug pages SEO]
  end
  shared --> dt1
  shared --> dt2
  dt1 -->|"historical_figures.veteran_id articles.community_event_id"| dt2
```

**Kế thừa dữ liệu (ĐT2 §2.2):** ĐT2 **không** xây lại dữ liệu cộng đồng — khai thác từ ĐT1 qua FK và API. Trong schema: `historical_figures.veteran_id`, `articles.community_event_id`, `articles.historical_event_id`.

**Thực tế code:** Cầu nối **articles** và **historical figures → veteran** đã có trên form admin (Phase A5). Public slug pages đã có (Phase D).

---

## 3. Ma trận đối chiếu chi tiết

Ký hiệu: ✅ Khớp · ⚠️ Một phần · ❌ Thiếu

### 3.1 Shared — dùng chung (chuyende §4 + PROJECT_SPEC §3)

| Yêu cầu đề cương | ĐT | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|-----|---------|----------|------------------|-----|--------------|
| Xác thực, đăng ký, đăng nhập | Shared | ✅ `POST /api/auth/register`, `login`, forgot/reset | ✅ `/login` (register = mode) | ✅ CTA landing → `/login` | ⚠️ | Không có route `/register` riêng |
| Phân quyền admin / CCB / công khai | Shared | ✅ roles: `admin`, `veteran`, `user` | ✅ `RequireAuth` | ⚠️ | ⚠️ | Spec gọi `public` → code dùng `user` |
| Cập nhật hồ sơ cá nhân | Shared | ✅ `PUT /api/auth/me` | ✅ `/profile` (cross-role) | ✅ `/profile` | ✅ | |
| Notification | Shared | ✅ `/api/notifications` | ✅ header dropdown | ✅ `/notifications` | ✅ | |
| Upload file (ảnh, video, tài liệu) | Shared | ✅ `/api/media/upload`, CRUD | ✅ `/admin/media` + MediaPickerDialog | ❌ browse public | ⚠️ | Picker gắn entity trên form admin ✅ |
| Logging / audit log | Shared | ✅ ghi DB + `GET /api/audit-logs` | ✅ `/admin/audit-logs` | — | ✅ | |
| DB + API tích hợp nội bộ | Shared | ✅ một `CCB_API` | — | — | ✅ | |

### 3.2 Đề tài 1 — yêu cầu cơ bản (§2.1)

| Yêu cầu đề cương | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|---------|----------|------------------|-----|--------------|
| Quản lý người dùng và phân quyền | ✅ Users, Roles API | ✅ `/admin/users` | — | ✅ | |
| Quản lý thông tin CCB (họ tên, năm sinh, đơn vị, thời gian phục vụ, chiến trường, thành tích) | ✅ `veterans`, `service_history` | ✅ Tab CCB trên UsersPage | ✅ `/veterans/:id` public | ✅ | Tab CCB thay page riêng |
| Tìm kiếm CCB theo đơn vị / địa phương / giai đoạn | ✅ `GET /api/veterans?unitId&regionId&periodId&search` | ⚠️ API có; admin filter theo user/role | ✅ `/veterans` public: dropdown filter | ✅ | |
| Quản lý kết nối cộng đồng | ✅ `/api/veteran-connections` | ✅ `/admin/connections` + create dialog | ✅ `/user/connections` | ✅ | |
| Quản lý hoạt động: tạo sự kiện, cập nhật | ✅ `/api/community-events` | ✅ `/admin/community-events` | ✅ `/events`, `/events/:id` | ✅ | |
| Đăng ký tham gia | ✅ `POST/DELETE .../register`, registrations API | ✅ `/admin/event-registrations` | ✅ user home + `/events/:id` | ✅ | |
| Theo dõi danh sách người tham gia | ✅ `GET .../registrations` + global list | ✅ dropdown “Tất cả sự kiện” + filter | — | ✅ | `GET /api/event-registrations` |

### 3.3 Đề tài 1 — yêu cầu nâng cao (§2.2)

| Yêu cầu đề cương | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|---------|----------|------------------|-----|--------------|
| Gợi ý kết nối theo đơn vị / địa phương / giai đoạn | ✅ `GET /api/veterans/{id}/suggestions` | ✅ `ConnectionSuggestionsPanel` (admin + `/user/connections`) | ✅ `/user/connections` | ✅ | |
| Dashboard: số CCB, hoạt động, người tham gia | ✅ `GET /api/dashboard/dt1` | ✅ charts + stats (chart trùng đã gộp A3) | — | ✅ | |
| Bản đồ phân bố cộng đồng | ✅ `GET /api/veterans/map`; ✅ province distribution | ✅ map tỉnh + `VeteranMapMarkersPanel` | ✅ `/veterans/map` | ✅ | |
| Timeline tham gia hoạt động CCB | ✅ `GET /api/veterans/{id}/registrations`; service history API | ✅ dashboard `ActivityTimeline` | ⚠️ Phase E: panel trên `/profile` | ⚠️ | |
| Audit log thay đổi quan trọng | ✅ | ✅ | — | ✅ | |

### 3.4 Đề tài 2 — yêu cầu cơ bản (§2.1)

| Yêu cầu đề cương | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|---------|----------|------------------|-----|--------------|
| Landing page sự kiện lịch sử (overview, bối cảnh, diễn biến, nhân vật, tư liệu) | ✅ CRUD fields trên `historical_events` | ✅ `/admin/historical-events` | ✅ `/history/:slug` | ✅ | |
| Quản lý bài viết, hình ảnh, video, tư liệu | ✅ articles, media | ✅ `/admin/articles`, `/admin/media` | ✅ `/news`, `/user/library` MVP | ✅ | |
| Tìm kiếm theo từ khóa / giai đoạn / sự kiện | ✅ `/api/search` | — | ✅ `/search`, sidebar → history | ✅ | |
| Danh sách sự kiện lịch sử tiêu biểu | ✅ published events API | ✅ admin list | ✅ landing API + `/user/history` | ✅ | |
| Nội dung có cấu trúc, dễ tra cứu | ✅ slug, tags schema | ✅ CMS admin | ✅ public slug pages | ✅ | |

### 3.5 Đề tài 2 — khai thác dữ liệu ĐT1 (§2.2)

| Yêu cầu đề cương | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|---------|----------|------------------|-----|--------------|
| Liên kết CCB làm nhân chứng / nhân vật giai đoạn | ✅ `historical_figures.veteran_id` | ✅ veteran picker trên figure form | ✅ hiển thị trên `/history/:slug` | ✅ | |
| Hiển thị hoạt động cộng đồng liên quan | ✅ FK articles | ✅ article → community event | ✅ `/events` public | ✅ | |
| Dùng tư liệu / ảnh từ ĐT1 làm nội dung | ✅ media polymorphic | ✅ MediaPickerDialog | ⚠️ public library MVP | ⚠️ | |
| Đồng bộ qua API tích hợp | ✅ cùng DB/API | — | — | ✅ | Monolith, không cần sync riêng |

### 3.6 Đề tài 2 — yêu cầu nâng cao (§2.3)

| Yêu cầu đề cương | Backend | Admin FE | User / Public FE | TT | Ghi chú "kỳ" |
|------------------|---------|----------|------------------|-----|--------------|
| CMS nội dung động | ✅ | ✅ CRUD chính | ✅ public đọc CMS | ✅ | |
| Liên kết bài viết với sự kiện lịch sử / hoạt động | ✅ | ✅ ArticleFormFields | ✅ `/news/:slug` | ✅ | |
| Gắn thẻ theo giai đoạn, chủ đề, địa danh | ✅ tags + assign API | ✅ TagMultiSelect trên article/event form | ⚠️ public hiển thị tag | ✅ | |
| Timeline lịch sử | ✅ `GET /api/historical-events/timeline` | — | ✅ `/user/explore` + `/user/history` | ✅ | |
| Thư viện media | ✅ | ✅ `/admin/media` | ⚠️ `/user/library` MVP | ⚠️ | |
| Đề xuất nội dung liên quan | ✅ related endpoints | ✅ `RelatedContentPanel` | ✅ related trên slug pages | ✅ | |
| Đa ngôn ngữ | ✅ i18n admin + public keys | ✅ | ⚠️ landing hero/stats hard-code | ⚠️ | D9 partial |
| SEO landing (slug) | ✅ slug backend | — | ✅ `PageMeta` trên slug pages | ✅ | |

---

## 4. Vì sao admin cảm giác kỳ? (phân tích gốc — đa số đã xử lý Phase A–D)

> **Lưu ý đọc tài liệu:** Các mục §4.1–§4.10 mô tả **trạng thái trước Phase A–D**. Cột “Hướng hợp lý” đã được implement trừ khi ghi chú trong §10.9.

Mỗi mục: **Triệu chứng** → **Đề cương / spec** → **Code hiện tại** → **Hướng hợp lý**.

### 4.1 Nav phẳng — không phân ĐT1 / ĐT2 / Shared

**Trạng thái:** ✅ **Đã xử lý (A1)** — [`adminNav.ts`](../CCB_WEB/src/layout/admin/adminNav.ts) nhóm `group.dt1` / `group.dt2` / `group.shared`.

**Triệu chứng (trước):** Mở sidebar admin thấy Tags (ĐT2) trước Periods...

**Đề cương:** §4 liệt kê phần dùng chung tách biệt; §1–2 mô tả hai phân hệ riêng vai trò.

**Code:** [`CCB_WEB/src/layout/admin/adminNav.ts`](../CCB_WEB/src/layout/admin/adminNav.ts) — 14 item phẳng, thứ tự: Dashboard → Users → Tags → Periods → … → Audit logs.

**Hướng hợp lý:** Nhóm nav (collapsible hoặc separator) — **ĐT1** (users, units, regions, periods*, community, registrations, connections), **ĐT2** (historical events, figures, articles, tags), **Shared** (media, audit, dashboard có thể đặt đầu). Đổi label Periods thành “Giai đoạn (CCB & lịch sử)” nếu giữ danh mục chung.

---

### 4.2 Veteran không phải entity admin riêng

**Trạng thái:** ✅ **Đã xử lý (B1)** — Tab “Tài khoản” / “Cựu chiến binh” trên [`UsersPage.tsx`](../CCB_WEB/src/features/admin/users/UsersPage.tsx).

**Triệu chứng (trước):** Spec và đề cương nói “Quản lý thông tin cựu chiến binh”; thực tế chỉ vào Users, mở dialog veteran/service history.

**Đề cương ĐT1 §2.1:** Quản lý hồ sơ CCB là trọng tâm phân hệ lõi.

**Code:**
- [`App.tsx`](../CCB_WEB/src/App.tsx): `/admin/veterans` → redirect `/admin/users`
- [`UsersPage.tsx`](../CCB_WEB/src/features/admin/users/UsersPage.tsx) + `VeteranProfileDialog`, `ServiceHistoryDialog`

**Hướng hợp lý:** Tab “Tài khoản” / “Hồ sơ CCB” trên cùng page, hoặc page `/admin/veterans` list-only (filter role veteran) vẫn dùng chung API — tránh mental model “Users = chỉ account”.

---

### 4.3 Workflow registrations / figures — dropdown thống nhất

**Trạng thái:** ✅ **Đã xử lý (B2, B3, B2.1)** — một dropdown sự kiện; không còn toggle “Theo sự kiện / Tất cả”.

**Triệu chứng (trước):** Event registrations và Historical figures không có list toàn cục; phải chọn event trước; sau B2/B3 từng có toggle + dropdown trùng ý nghĩa.

**Code hiện tại:**
- [`EventRegistrationsPage.tsx`](../CCB_WEB/src/features/admin/event-registrations/EventRegistrationsPage.tsx) — dropdown: **“Tất cả sự kiện”** hoặc filter theo event; `GET /api/event-registrations`; cột `eventTitle` khi xem tất cả
- [`HistoricalFiguresPage.tsx`](../CCB_WEB/src/features/admin/historical-figures/HistoricalFiguresPage.tsx) — cùng pattern; tạo figure chỉ khi đã chọn event cụ thể (không phải “Tất cả”)

**Quy ước UX:** Một control filter event — đồng bộ với Articles, Connections (không bắt buộc chọn parent trước khi xem list).

---

### 4.4 API orphan — backend đủ, admin UI nửa vời

**Trạng thái:** ✅ **Đã nối UI (Phase A/B)** — bảng dưới là snapshot **trước** khi implement.

| API | File backend | Frontend (hiện tại) |
|-----|--------------|---------------------|
| `GET /api/veterans/{id}/suggestions` | `VeteransController.cs` | ✅ `ConnectionSuggestionsPanel` |
| `GET /api/veterans/map` | `VeteransController.cs` | ✅ dashboard panel + `/veterans/map` |
| `GET /api/dashboard/activity-timeline` | `DashboardController.cs` | ✅ `ActivityTimeline` |
| Tags trên article/event form | — | ✅ `TagMultiSelect` |
| `GET /api/articles/{id}/related` | ArticlesController | ✅ `RelatedContentPanel` |
| `GET /api/historical-events/{id}/related` | HistoricalEventsController | ✅ `RelatedContentPanel` |

---

### 4.5 Dashboard trộn ĐT1 + ĐT2 + map

**Trạng thái:** ✅ **Đã xử lý (A2, A3, B7)** — timeline gắn; chart trùng đã gộp; map marker panel.

**Triệu chứng (trước):** Một page chứa map cộng đồng, chart CCB, chart CMS, không có timeline hoạt động.

**Đề cương ĐT1 §2.2:** Dashboard thống kê + bản đồ + timeline hoạt động.

**Code:**
- [`DashboardPage.tsx`](../CCB_WEB/src/features/admin/dashboard/DashboardPage.tsx) — `DashboardCommunitySection` + `DashboardDt1Section` + `DashboardDt2Section`
- [`useDashboardCharts.ts`](../CCB_WEB/src/features/admin/dashboard/useDashboardCharts.ts) — `communityActivity` (4 metric) và `eventsFunnel` (3 metric trùng subset)
- `ActivityTimeline.tsx` + `fetchActivityTimeline()` — **không được render**

**Hướng hợp lý:** Gắn timeline; gộp hoặc phân tách chart trùng; map section ghi rõ “phân bố theo tỉnh” vs roadmap “marker CCB”.

---

### 4.6 Liên thông ĐT1↔ĐT2

**Trạng thái:** ✅ **Đã xử lý (A5, B4)** — veteran picker trên figure form; related content panel.

**Triệu chứng (trước):** Nhân vật lịch sử không link được CCB thật trên form.

**Đề cương ĐT2 §2.2:** Khai thác CCB làm nhân chứng; hoạt động cộng đồng bổ sung landing.

**Code:**
- ✅ [`ArticleFormFields.tsx`](../CCB_WEB/src/features/admin/articles/ArticleFormFields.tsx) — `historicalEventId`, `communityEventId`
- ✅ [`HistoricalFiguresPage.tsx`](../CCB_WEB/src/features/admin/historical-figures/HistoricalFiguresPage.tsx) — `veteranId` picker + `toPayload()` gửi veteran

---

### 4.7 Connections admin

**Trạng thái:** ✅ **Đã xử lý (B6, A6)** — create dialog trên Connections; suggestions trong VeteranProfileDialog.

**Triệu chứng (trước):** Trang Connections chỉ xem, đổi status, xóa.

**Đề cương:** Admin quản lý kết nối; nâng cao có gợi ý (veteran-facing nhưng admin cũng cần demo).

**Code:** [`ConnectionsPage.tsx`](../CCB_WEB/src/features/admin/connections/ConnectionsPage.tsx) — `onUpdate` status, `onDelete`; không `onCreate`.

**Hướng hợp lý:** Panel gợi ý trong Users (khi xem veteran) + nút tạo connection; hoặc create dialog trên Connections page.

---

### 4.8 Tags — CRUD tách rời nội dung

**Trạng thái:** ✅ **Đã xử lý (A4)** — `TagMultiSelect` trên Article + Historical event form.

**Triệu chứng (trước):** Có menu Tags riêng; form article/event không gán tag được.

**Đề cương ĐT2 §2.3:** Gắn thẻ theo giai đoạn, chủ đề, địa danh.

**Code:** Service types có `tagIds` (`articlesService.ts`, `historicalEventsService.ts`) nhưng form fields không render multi-select.

**Hướng hợp lý:** Multi-select tags trên Article + Historical event form; có thể gọi assign API sau save hoặc gửi `tagIds` trong body create/update nếu API hỗ trợ.

---

### 4.9 Role `user` vs routing auth

**Trạng thái:** ✅ **Đã xử lý (C1, C2)** — `getDefaultHomePath()` → `/user/explore`; profile → `/profile`.

**Triệu chứng (trước):** Sau login, non-admin không về portal user; profile nằm `/admin/profile`.

**Code:**
- [`authRouting.ts`](../CCB_WEB/src/shared/auth/authRouting.ts): `getDefaultHomePath()` → non-admin = `/login`
- [`userFooterContent.ts`](../CCB_WEB/src/features/user/_shared/shell/userFooterContent.ts): profile → `/admin/profile`

**Hướng hợp lý:** Default home → `/user/explore`; profile → `/profile` (redirect như hiện tại hoặc route neutral).

---

### 4.10 Doc lệch code (gây nhầm khi đọc spec)

| Doc cũ | Code thực tế |
|--------|--------------|
| `list_features.md`: `/admin/notifications` | `/notifications` cross-role |
| `list_features.md`: user explore “chưa nối API” | [`userHomeService.ts`](../CCB_WEB/src/features/user/home/userHomeService.ts) đã gọi veterans, events, articles, media, timeline |
| `PROJECT_SPEC`: Recharts | Dashboard dùng custom chart components (Donut, VerticalBar, …) |

Cập nhật doc khi rảnh — không ảnh hưởng runtime nhưng gây “kỳ” khi onboard dev mới.

---

## 5. So sánh routing — mục tiêu vs thực tế

### 5.1 Admin routes

| Route mục tiêu (`PROJECT_SPEC` §6) | Thực tế `App.tsx` | Ghi chú |
|--------------------------------------|-------------------|---------|
| `/admin/dashboard` | ✅ | |
| `/admin/veterans` | ⚠️ redirect → `/admin/users` | |
| `/admin/users` | ✅ | Gộp veteran |
| `/admin/units`, `regions`, `periods` | ✅ | |
| `/admin/community-events` | ✅ | |
| `/admin/community-events/:id/registrations` | ⚠️ `/admin/event-registrations?eventId=` | Pattern khác spec |
| `/admin/connections` | ✅ | |
| `/admin/historical-events`, `historical-figures`, `articles`, `tags`, `media` | ✅ | |
| `/admin/audit-logs` | ✅ | |
| `/admin/notifications` | ❌ | → `/notifications` |
| `/admin/profile` | ✅ | Mọi role |

### 5.2 Public & user routes

| Route mục tiêu | Thực tế | Ghi chú |
|----------------|---------|---------|
| `/` landing | ✅ `LandingPage` | Nối API (D7); mock fallback |
| `/login`, `/register` | ⚠️ chỉ `/login` | Register = tab/mode |
| `/veterans`, `/veterans/:id` | ✅ | |
| `/veterans/map` | ✅ | |
| `/events`, `/events/:id` | ✅ | + register flow |
| `/history/:slug` | ✅ | Public slug |
| `/user/history` | ✅ MVP | Query + link `/history/:slug` |
| `/news`, `/news/:slug` | ✅ | |
| `/search` | ✅ | |
| `/profile` | ✅ | Cross-role |
| `/user/explore` | ✅ | Home user portal |
| `/user/library` | ✅ MVP | |
| `/user/connections` | ✅ | Veteran self-service kết nối |

---

## 6. User / public — tóm tắt (sau Phase C–D)

### 6.1 Landing `/`

[`LandingPage.tsx`](../CCB_WEB/src/features/public/landing/LandingPage.tsx): nối API sự kiện lịch sử, sự kiện cộng đồng, bài viết (D7); search form → `/search`; CTA → `/veterans`, `/events`, `/news`. Hero/stats/features vẫn hard-code VI (D9 partial).

### 6.2 User shell

[`UserLayout.tsx`](../CCB_WEB/src/layout/user/UserLayout.tsx): `onSearch` → `/user/history?...`; `onEventSelect` → `/history/:slug`; `onMediaCategorySelect` → `/user/library?category=`.

### 6.3 `/user/explore`

[`userHomeService.ts`](../CCB_WEB/src/features/user/home/userHomeService.ts): mix ĐT1+ĐT2; đăng ký sự kiện qua `registerForCommunityEvent` (C6).

### 6.4 `/user/connections`

[`UserConnectionsPage.tsx`](../CCB_WEB/src/features/user/connections/UserConnectionsPage.tsx): veteran tự gửi/chấp nhận/từ chối kết nối; gợi ý qua `ConnectionSuggestionsPanel` (R2).

### 6.5 Phase E — `/profile` veteran (ĐT1)

- Quá trình phục vụ: tái dùng `ServiceHistoryDialog` trên [`ProfilePage.tsx`](../CCB_WEB/src/shared/profile/ProfilePage.tsx).
- Sự kiện đã đăng ký: `GET /api/veterans/{id}/registrations` → `VeteranParticipationPanel`.
- User home: feature cards link tới route tương ứng.

---

## 7. Kiến trúc thực tế vs mong đợi (sơ đồ)

```mermaid
flowchart LR
  subgraph public [Public]
    L["/ Landing + API"]
    VetPub["/veterans filter"]
    Events["/events register"]
  end
  subgraph userShell [User shell auth]
    E["/user/explore"]
    Conn["/user/connections"]
    Hist["/user/history"]
    Lib["/user/library"]
    Prof["/profile Phase E"]
  end
  subgraph admin [Admin role]
    Nav["Nav DT1 DT2 Shared"]
    CRUD["CRUD + dashboard"]
  end
  L --> E
  Login["/login"] --> E
  Prof --> Conn
```

---

## 8. Khuyến nghị hướng build (tóm tắt)

Chi tiết từng bước sửa code → **§10 Kế hoạch chỉnh sửa**.

| Ưu tiên | Phạm vi | Mục tiêu |
|---------|---------|----------|
| **Phase A** | Admin nhanh | Nav nhóm, timeline, tags, veteranId, suggestions, gom chart dashboard |
| **Phase B** | Admin workflow | Tab Veterans, view all registrations/figures, related content, media picker |
| **Phase C** | Auth + user shell | Home path, profile route, sidebar handlers, footer links |
| **Phase D** | Public ĐT1+ĐT2 | Slug pages, tra cứu CCB, events, landing API, map marker |

**Nguyên tắc khi sửa:** Ưu tiên **nối API đã có** trước khi viết API mới; mỗi task xong cập nhật checklist §10.5 + [`list_features.md`](list_features.md); tuân [`RULES_FRONTEND.md`](frontend/RULES_FRONTEND.md).

---

## 9. Phụ lục

### 9.1 File code then chốt theo chủ đề “kỳ”

| Chủ đề | File chính |
|--------|------------|
| Admin nav phẳng | `CCB_WEB/src/layout/admin/adminNav.ts` |
| Veteran gộp Users | `CCB_WEB/src/features/admin/users/UsersPage.tsx`, `App.tsx` L52 |
| Picker workflow | `EventRegistrationsPage.tsx`, `HistoricalFiguresPage.tsx` |
| Tag orphan | `ArticleFormFields.tsx`, `HistoricalEventFormFields.tsx`, `TagsController.cs` |
| veteranId orphan | `HistoricalFiguresPage.tsx`, `historicalFiguresService.ts` |
| Dashboard timeline | `DashboardPage.tsx`, `ActivityTimeline.tsx`, `dashboardService.ts` |
| Chart trùng | `useDashboardCharts.ts` |
| Suggestions orphan | `VeteransController.cs`, (no FE service) |
| Auth routing | `authRouting.ts` |
| Landing tra cứu sai ngữ nghĩa | `LandingPage.tsx` L90–264, `landingContent.ts` |
| User sidebar no-op | `UserLayout.tsx`, `UserShellLayout.tsx` |
| Footer link misleading | `userFooterContent.ts` |

### 9.2 Backend controllers (tham chiếu nhanh)

`CCB_API/Controllers/`: Auth, Users, Roles, Veterans, ServiceHistory, MilitaryUnits, Regions, HistoricalPeriods, VeteranConnections, CommunityEvents, EventRegistrations, HistoricalEvents, HistoricalFigures, Articles, Tags, Media, Notifications, AuditLogs, Dashboard, Search.

### 9.3 Tài liệu liên quan

| File | Mục đích |
|------|----------|
| [`doc/list_features.md`](list_features.md) | Backlog chi tiết A1–A16, B4–D3, §4–§5 |
| [`doc/frontend/FRONTEND_RULES_AUDIT.md`](frontend/FRONTEND_RULES_AUDIT.md) | Audit vi phạm RULES frontend |
| [`doc/PROJECT_SPEC.md`](PROJECT_SPEC.md) | Schema, API, routing mục tiêu |
| [`doc/chuyende.txt`](chuyende.txt) | Đề cương gốc |

### 9.4 Cách dùng tài liệu này

1. **Onboard / review đề tài:** đọc §1 + §4 trước — hiểu vì sao admin “kỳ”.
2. **Bắt đầu sửa:** làm theo thứ tự **§10.2** (Phase A → B → C → D); tick **§10.5**.
3. **Verify fix:** cập nhật ma trận §3 cột TT và mục tương ứng trong `list_features.md`.

---

## 10. Kế hoạch chỉnh sửa (bắt đầu implement)

> **Cập nhật:** 2026-06-07  
> **Mục tiêu:** Biến phân tích §4 thành lộ trình sửa code có thứ tự, file cụ thể, tiêu chí “xong”.

### 10.1 Tổng quan lộ trình

```mermaid
flowchart LR
  A[Phase_A Admin quick wins] --> B[Phase_B Admin workflow]
  B --> C[Phase_C Auth user shell]
  C --> D[Phase_D Public portal]
```

| Phase | Thời lượng ước tính | Phụ thuộc | Giảm “kỳ” admin |
|-------|---------------------|-----------|-----------------|
| **A** | 2–4 ngày | Không | Cao — làm trước |
| **B** | 3–5 ngày | Phase A (nav/i18n) | Trung bình |
| **C** | 2–3 ngày | Không chặn A | Thấp (user) |
| **D** | 1–2 tuần | CMS có data publish | Public demo đề tài |

**Thứ tự đề xuất trong một sprint:** `A1 → A2 → A3 → A4 → A5 → A6` (xem bảng dưới), rồi `B1`, `B2`…

---

### 10.2 Phase A — Admin quick wins (API sẵn, không backend mới)

#### A1 — Nhóm sidebar admin (ĐT1 / ĐT2 / Shared)

| | |
|--|--|
| **Sửa §4** | 4.1 Nav phẳng |
| **Backlog** | — (mới) |
| **File sửa** | `CCB_WEB/src/features/admin/_shared/shell/types.ts` — thêm `NavGroup { labelKey, items[] }`; `AppSidebarNav.tsx` — render group + separator; `CCB_WEB/src/layout/admin/adminNav.ts` — export `ADMIN_NAV_GROUPS`; `AdminLayout` / shell truyền groups thay flat list; `vi.json` + `en.json` — keys `menu.group.dt1`, `menu.group.dt2`, `menu.group.shared`; đổi `menu.periods` → “Giai đoạn (CCB & lịch sử)” nếu cần |
| **Việc làm** | 1) Định nghĩa 3 nhóm: **ĐT1** (users, units, regions, periods, community-events, event-registrations, connections); **ĐT2** (historical-events, historical-figures, articles, tags); **Shared** (dashboard, media, audit-logs). 2) Dashboard đặt đầu hoặc trong Shared. 3) Giữ mobile drawer dùng cùng structure |
| **Xong khi** | Sidebar có heading 3 nhóm; thứ tự item không còn Tags trước Periods; `npm run build` pass |

#### A2 — Gắn Activity timeline lên dashboard

| | |
|--|--|
| **Sửa §4** | 4.5 Dashboard |
| **Backlog** | **B4** |
| **File sửa** | `useDashboardActivity.ts` (mới) — gọi `fetchActivityTimeline`; `DashboardPage.tsx` — section dưới `DashboardDt1Section` hoặc cạnh map; `ActivityTimeline.tsx` (sẵn); `dashboardService.ts`; i18n `dashboard.activity_timeline.*` nếu thiếu |
| **Việc làm** | Hook + loading skeleton + empty state; refresh cùng nút dashboard; lỗi → `appToast` (RULES §9.1) |
| **Xong khi** | Dashboard hiển thị danh sách đăng ký sự kiện gần đây; F5 + Refresh hoạt động |

#### A3 — Gom / bỏ chart trùng trên dashboard

| | |
|--|--|
| **Sửa §4** | 4.5 Dashboard |
| **File sửa** | `useDashboardCharts.ts` — bỏ `eventsFunnel` hoặc thay metric (vd. registrations trend); `DashboardDt1Section.tsx` — bỏ card trùng; i18n |
| **Việc làm** | Chọn **một** chart cho events/registrations (giữ `communityActivity` 4 cột **hoặc** funnel 3 cột + thêm metric khác như `pendingConnections`); không hai card cùng số Events/Upcoming/Registrations |
| **Xong khi** | Không còn hai chart cùng label `dashboard.labels.events` / upcoming / registrations |

#### A4 — Multi-select tags (Articles + Historical events)

| | |
|--|--|
| **Sửa §4** | 4.8 Tags |
| **Backlog** | **D3** (+ articles tags) |
| **File sửa** | `ArticleFormFields.tsx`, `articlesPage.constants.ts`, `useArticlesPageCrud.ts` — field `tagIds`; `HistoricalEventFormFields.tsx`, tương tự historical events; load tags từ `tagsService`; gửi `tagIds` on create/update **hoặc** gọi `POST /api/tags/article/{id}` sau save; `articlesService.ts`, `historicalEventsService.ts` |
| **Việc làm** | Pattern multi-select (Combobox/Command multi) giống shadcn; hiển thị tag trên list column nếu API trả `tags[]` |
| **Xong khi** | Tạo/sửa bài viết và sự kiện lịch sử lưu được ≥1 tag; reload form thấy tag đã gán |

#### A5 — Veteran picker trên Historical figures

| | |
|--|--|
| **Sửa §4** | 4.6 Liên thông ĐT1↔ĐT2 |
| **Backlog** | A10 (link veteran) — hoàn thiện UI |
| **File sửa** | `HistoricalFiguresPage.tsx` — `FigureForm` + `veteranId`; `toPayload()` gửi `veteranId`; combobox search `fetchVeterans({ search })`; column list hiển thị tên CCB nếu link; `historicalFiguresService.ts` |
| **Việc làm** | Optional “Liên kết CCB” + clear; không bắt buộc veteran (nhân vật nhập tay vẫn được) |
| **Xong khi** | Figure lưu `veteranId`; list/detail admin thấy tên CCB linked |

#### A6 — Panel gợi ý kết nối (Users / veteran dialog)

| | |
|--|--|
| **Sửa §4** | 4.4 API orphan, 4.7 Connections |
| **Backlog** | **C1** |
| **File sửa** | `veteransService.ts` — `fetchVeteranSuggestions(id)`; `ConnectionSuggestionsPanel.tsx` (mới); `UsersPage.tsx` hoặc `VeteranProfileDialog.tsx` — embed panel; `connectionsService.ts` — create connection; i18n |
| **Việc làm** | List card gợi ý (unit/region/period match); nút “Gửi kết nối” → POST connection; toast success |
| **Xong khi** | Admin mở hồ sơ CCB → thấy suggestions → tạo connection thành công |

---

### 10.3 Phase B — Admin workflow & CMS nâng cao

#### B1 — Tab / view “Cựu chiến binh” trên Users

| | |
|--|--|
| **Sửa §4** | 4.2 Veteran gộp Users |
| **Backlog** | **B5** (tuỳ chọn — khuyến nghị tab thay page riêng) |
| **File sửa** | `UsersPage.tsx` — Tabs: “Tài khoản” / “Cựu chiến binh”; tab 2 filter `role=veteran` hoặc gọi `fetchVeterans`; tái dùng dialog veteran; i18n |
| **Xong khi** | Admin vào Users → tab CCB thấy list veteran + actions (profile, service history, suggestions) |

#### B2 — Event registrations: chế độ “Tất cả”

| | |
|--|--|
| **Sửa §4** | 4.3 Picker workflow |
| **File sửa** | `EventRegistrationsPage.tsx`; backend **có thể cần** `GET /api/event-registrations?page=` — kiểm tra trước; nếu chưa có → Phase B blocker nhỏ (thêm endpoint list global) |
| **Việc làm** | Dropdown sự kiện: option **“Tất cả sự kiện”** + filter theo event; search/status; **không** toggle riêng (B2.1) |
| **Xong khi** | Admin xem registrations cross-event hoặc theo event qua một dropdown |

#### B3 — Historical figures: list toàn cục (tuỳ chọn)

| | |
|--|--|
| **Sửa §4** | 4.3 |
| **File sửa** | Backend: `GET /api/historical-figures?page=`; FE `HistoricalFiguresPage.tsx` — dropdown all/filter (B2.1) |
| **Xong khi** | Có view list figures không bắt buộc chọn event trước |

#### B4 — Related content trên form Articles / Historical events

| | |
|--|--|
| **Backlog** | **D2** |
| **File sửa** | `articlesService.ts` — `fetchRelatedArticles`; section read-only trong edit dialog; tương tự historical events |
| **Xong khi** | Edit bài/sự kiện → panel “Liên quan” hiển thị 3–5 item từ API |

#### B5 — Media picker gắn entity (Articles, Community events, Historical events)

| | |
|--|--|
| **Backlog** | **D1** |
| **File sửa** | `shared/media/MediaPickerDialog.tsx` (mới); tích hợp form các page trên; upload/link `entityType` + `entityId` |
| **Xong khi** | Chọn ảnh từ thư viện gắn vào bản ghi; `/admin/media` filter thấy entity |

#### B6 — Connections: create từ admin (tuỳ chọn)

| | |
|--|--|
| **Sửa §4** | 4.7 |
| **File sửa** | `ConnectionsPage.tsx` — create dialog chọn 2 veteran + type |
| **Xong khi** | Admin tạo connection thủ công ngoài suggestions |

#### B7 — Map marker CCB (dashboard hoặc page riêng)

| | |
|--|--|
| **Backlog** | **C2** |
| **File sửa** | `veteransService.ts` — `fetchVeteransMap()`; component map markers; tích hợp dashboard hoặc `/admin/dashboard` tab |
| **Xong khi** | Marker click → popup tên CCB; dùng `GET /api/veterans/map` |

---

### 10.4 Phase C — Auth & user shell

#### C1 — Post-login home cho non-admin

| | |
|--|--|
| **Sửa §4** | 4.9 Role/routing |
| **File sửa** | `authRouting.ts` — `getDefaultHomePath`: `veteran`/`user` → `/user/explore`; `LoginPage.tsx` verify redirect |
| **Xong khi** | Login role user/veteran → vào `/user/explore`, không quay `/login` |

#### C2 — Profile route trung lập

| | |
|--|--|
| **File sửa** | `App.tsx` — route `/profile` render `ProfilePage` (bỏ redirect chỉ `/admin/profile`); header user + admin trỏ `/profile`; `userFooterContent.ts` |
| **Xong khi** | User không thấy URL `/admin/profile` khi sửa hồ sơ |

#### C3 — Wire user sidebar handlers

| | |
|--|--|
| **Sửa §4** | §6.2 User shell |
| **File sửa** | `UserLayout.tsx` — `useNavigate`; `onSearch` → `/user/history?keyword=&periodId=&tagId=`; `onEventSelect` → `/history/:slug` (Phase D) hoặc tạm modal; `onMediaCategorySelect` → `/user/library?category=` |
| **Xong khi** | Search sidebar điều hướng có query; click featured event không no-op |

#### C4 — History + Library pages (MVP)

| | |
|--|--|
| **File sửa** | `HistoryPage.tsx` — đọc query, gọi `GET /api/historical-events/timeline` hoặc search; `LibraryPage.tsx` — list media/articles published; `userHomeService` tái sử dụng |
| **Xong khi** | Hai route không còn placeholder |

#### C5 — Footer links + landing copy

| | |
|--|--|
| **Sửa §4** | §6.1 Landing |
| **File sửa** | `userFooterContent.ts` — link đúng route; `LandingPage.tsx` — đổi “Tra cứu cựu chiến binh” thành “Khám phá lịch sử” **hoặc** tách section CCB riêng (Phase D11); `landingContent.ts` |
| **Xong khi** | Không còn label CCB trỏ tới search lịch sử |

#### C6 — Đăng ký sự kiện trên user home

| | |
|--|--|
| **File sửa** | `UserHomePage.tsx` — handler gọi `POST /api/community-events/{id}/register`; role veteran; toast + refresh |
| **Xong khi** | Veteran bấm đăng ký → API success |

---

### 10.5 Phase D — Public portal (đề cương user-facing)

| ID | Hạng mục | Route | File gợi ý | Backlog |
|----|----------|-------|------------|---------|
| D1 | Landing page sự kiện lịch sử | `/history/:slug` | `features/public/history/HistoricalEventPublicPage.tsx`, `App.tsx` | §5 |
| D2 | Danh sách + chi tiết bài viết | `/news`, `/news/:slug` | `features/public/news/*` | §5 |
| D3 | Tìm kiếm toàn hệ thống | `/search` | `SearchPage.tsx`, `GET /api/search` | §5 |
| D4 | Tra cứu CCB | `/veterans`, `/veterans/:id` | filter unit/region/period, `fetchVeterans` | §4 |
| D5 | Sự kiện cộng đồng public | `/events`, `/events/:id` | + register flow | §4 |
| D6 | Bản đồ CCB public | `/veterans/map` | map component | C2 |
| D7 | Landing nối API | `/` | thay mock bằng published events/articles | §5 |
| D8 | SEO meta / OG | slug pages | `react-helmet` hoặc Vite plugin | §5 |
| D9 | i18n landing | `/` | chuyển hard-code VI → `en.json`/`vi.json` | §7 |

**Thứ tự Phase D:** `D1 → D2 → D3` (ĐT2 demo) → `D4 → D5` (ĐT1) → `D7 → D8`.

---

### 10.6 Checklist theo dõi tiến độ

Copy block và tick khi xong:

```
Phase A — Admin quick wins
[x] A1 Nhóm sidebar ĐT1 / ĐT2 / Shared
[x] A2 Activity timeline dashboard (B4)
[x] A3 Bỏ chart trùng dashboard
[x] A4 Tags trên Articles + Historical events (D3)
[x] A5 veteranId trên Historical figures
[x] A6 Gợi ý kết nối (C1)

Phase B — Admin workflow
[x] B1 Tab CCB trên Users
[x] B2 Registrations view “Tất cả”
[x] B2.1 Gộp dropdown (bỏ ViewModeToggle)
[x] B3 Figures list toàn cục
[x] B4 Related content UI (D2)
[x] B5 Media picker (D1)
[x] B6 Connections create admin
[x] B7 Map marker CCB (C2)

Phase C — Auth & user shell
[x] C1 getDefaultHomePath → /user/explore
[x] C2 Profile /profile
[x] C3 Sidebar handlers
[x] C4 History + Library MVP
[x] C5 Footer + landing copy
[x] C6 Event register user home

Phase D — Public portal
[x] D1 /history/:slug
[x] D2 /news/:slug
[x] D3 /search
[x] D4 /veterans
[x] D5 /events
[x] D6 /veterans/map
[x] D7 Landing API
[x] D8 SEO
[x] D9 Landing i18n
```

---

### 10.7 Đồng bộ tài liệu sau mỗi phase

| Khi xong | Cập nhật | Trạng thái |
|----------|----------|------------|
| Mỗi task A/B | `list_features.md` — đổi ❌/⚠️ → ✅ | ✅ (lần này) |
| Phase A xong | §3 ma trận | ✅ (lần này) |
| Phase C xong | §3 + §5 routing tables | ✅ (lần này) |
| Phase D xong | §3 public rows; `PROJECT_SPEC` §6 note | ⚠️ `PROJECT_SPEC` — note ngắn tuỳ chọn |

---

### 10.8 Rủi ro / blocker (đã giải quyết)

| Task | Trạng thái |
|------|------------|
| B2 Registrations all — `GET /api/event-registrations` | ✅ Đã có + FE |
| B3 Figures all — `GET /api/historical-figures` | ✅ Đã có + FE |
| A4 Tags — `tagIds` trong body | ✅ |
| D1 slug public — `AllowAnonymous` GET slug | ✅ |

---

### 10.9 Công việc còn lại (backlog sau Phase D)

| ID | Hạng mục | Ghi chú |
|----|----------|---------|
| R1 | Landing i18n đầy đủ (D9) | Hero, stats, features trong `LandingPage.tsx` vẫn hard-code VI | bỏ qua không đụng tới
| ~~R2~~ | ~~Veteran self-service connections~~ | ✅ `/user/connections` — gợi ý, gửi, chấp nhận/từ chối |
| ~~R3~~ | ~~Refresh token (C3)~~ | ✅ `POST /api/auth/refresh` + cache rotate + FE interceptor |
| R4 | `/admin/veterans` page riêng (B5) | Tuỳ chọn — hiện redirect → users + tab CCB |
| ~~R5~~ | ~~Filter unit/region/period trên `/veterans` public~~ | ✅ Dropdown đơn vị/khu vực/giai đoạn |
| ~~R6~~ | ~~`PROJECT_SPEC.md` §6~~ | ✅ Mục “Routing thực tế” |

---

### 10.10 Phase E — Veteran portal (ĐT1 user-facing)

| ID | Hạng mục | File | Trạng thái |
|----|----------|------|------------|
| E1 | `fetchVeteranParticipation` + ownership `GetParticipation` | `veteransService.ts`, `VeteransController.cs` | ✅ |
| E2 | Service history trên `/profile` | `ProfilePage.tsx`, `ServiceHistoryDialog.tsx` | ✅ |
| E3 | Panel sự kiện đã đăng ký | `VeteranParticipationPanel.tsx`, `ProfilePage.tsx` | ✅ |
| E4 | Feature cards user home → Link | `userHomeContent.ts`, `UserHomePage.tsx` | ✅ |
| E5 | i18n + build | `vi.json`, `en.json` | ✅ |

Checklist:

```
Phase E — Veteran portal
[x] E1 fetchVeteranParticipation + BE ownership
[x] E2 ServiceHistoryDialog on profile
[x] E3 VeteranParticipationPanel on profile
[x] E4 User home feature card links
[x] E5 i18n + npm run build
```

---

*Tai lieu phan tich + ke hoach chinh sua. Cap nhat checklist §10.6 / §10.10 khi implement.*

# PROJECT SPEC — Hệ thống Cựu Chiến Binh (Đề tài tốt nghiệp)

> **Lưu ý cho AI / dev:** Đây là đặc tả nghiệp vụ và thiết kế ban đầu. Phần **schema, API, feature, routing** vẫn có giá trị tham chiếu.
>
> Cấu trúc code **hiện tại** (đã migrate) — đọc **`doc/folder_structure.md`**. Quy ước implement — đọc `.cursor/rules/CCB-frontend.mdc`, `.cursor/rules/CCB-backend.mdc`.
>
> Một số chi tiết trong file này có thể lệch so với code thực tế (ví dụ: frontend `src/pages/` → `features/<role>/<feature>/`, backend tên project `CCB_API`, upload local thay Cloudinary).

---

## 1. TỔNG QUAN DỰ ÁN

Xây dựng hệ thống web gồm 2 phân hệ tích hợp:

- **Đề tài 1:** Hệ thống quản lý thông tin, kết nối cộng đồng và hoạt động của cựu chiến binh (CCB)
- **Đề tài 2:** Cổng thông tin lịch sử số và truyền thông cộng đồng cựu chiến binh

Hai phân hệ dùng chung database, authentication, phân quyền, upload file, notification và audit log. Giao tiếp qua REST API nội bộ.

---

## 2. TECH STACK

### Frontend
- React 19 + Vite
- Tailwind CSS v4
- shadcn/ui (component library)
- React Router v7 (routing)
- TanStack Query + Axios (gọi API, cache)
- React Hook Form + Zod (form & validation)
- TanStack Table (bảng dữ liệu)
- Recharts (biểu đồ dashboard)
- Leaflet + react-leaflet (bản đồ phân bố CCB)
- Tiptap (rich text editor cho CMS)

### Backend
- ASP.NET Core 8 (REST API)
- Entity Framework Core 8 (ORM)
- Npgsql.EntityFrameworkCore.PostgreSQL (EF Core provider)
- ASP.NET Core Identity + JWT Bearer (authentication)
- FluentValidation (validate request)
- Swagger / Scalar (API docs)
- Cloudinary SDK (upload file ảnh/video)

### Database
- PostgreSQL (uuid làm primary key, dùng `gen_random_uuid()`)

---

## 3. DATABASE SCHEMA (22 bảng)

### Nhóm dùng chung (8 bảng)

```sql
-- Tài khoản người dùng
users (id uuid PK, full_name, email unique, password_hash, avatar_url, is_active bool, created_at, updated_at)

-- RBAC
roles (id uuid PK, name unique, description)
permissions (id uuid PK, name unique, description)
role_permissions (role_id FK, permission_id FK) -- composite PK
user_roles (user_id FK, role_id FK) -- composite PK

-- Hệ thống
audit_logs (id uuid PK, user_id FK, action, entity_type, entity_id, old_data json, new_data json, ip_address, created_at)
notifications (id uuid PK, user_id FK, type, title, content, is_read bool default false, created_at)
media_files (id uuid PK, uploaded_by FK, file_url, file_type[image|video|document], original_name, file_size bigint, entity_type, entity_id, created_at)
-- media_files dùng polymorphic: entity_type + entity_id để gắn vào bất kỳ bảng nào
```

### Đề tài 1 — Quản lý CCB (8 bảng)

```sql
-- Danh mục
military_units (id uuid PK, name, code unique, description, parent_id FK self-ref, created_at)
regions (id uuid PK, name, type[province|district|battlefield], coordinates, parent_id FK self-ref)
historical_periods (id uuid PK, name, year_start int, year_end int, description)

-- Cựu chiến binh
veterans (id uuid PK, user_id FK unique nullable, full_name, birth_year, death_year, hometown, achievements, status[active|deceased|unknown], created_at, updated_at)
service_history (id uuid PK, veteran_id FK, unit_id FK, region_id FK, period_id FK, start_year, end_year, role_title, note)
-- Mỗi CCB có nhiều service_history — thay vì nhét unit/region/period vào bảng veterans

-- Kết nối & sự kiện
veteran_connections (id uuid PK, veteran_id_1 FK, veteran_id_2 FK, connection_type[unit|region|period], status[pending|accepted|rejected], created_at)
community_events (id uuid PK, created_by FK, title, description, event_type[meeting|commemoration|conference|social], location, region_id FK, event_date timestamp, max_participants, status[upcoming|ongoing|completed|cancelled], created_at, updated_at)
event_registrations (id uuid PK, event_id FK, veteran_id FK, status[registered|attended|cancelled], registered_at) -- unique(event_id, veteran_id)
```

### Đề tài 2 — Cổng lịch sử số (6 bảng)

```sql
-- Nội dung lịch sử
historical_events (id uuid PK, period_id FK, region_id FK, title, slug unique, overview, historical_context, key_developments, year_start, year_end, status[draft|published], view_count int default 0, created_at, updated_at)
historical_figures (id uuid PK, historical_event_id FK, veteran_id FK nullable, name, biography, role_in_event, created_at)

-- Truyền thông
articles (id uuid PK, author_id FK, title, slug unique, content text, historical_event_id FK nullable, community_event_id FK nullable, status[draft|published|archived], view_count int default 0, published_at, created_at, updated_at)
tags (id uuid PK, name unique, type[period|topic|location], slug unique)
article_tags (article_id FK, tag_id FK) -- composite PK
historical_event_tags (historical_event_id FK, tag_id FK) -- composite PK
```

---

## 4. CÁC ROLES & PERMISSIONS

```
Roles:
- admin       → toàn quyền
- veteran     → xem, chỉnh hồ sơ cá nhân, đăng ký sự kiện, kết nối
- public      → chỉ xem nội dung công khai

Permissions:
- manage_users
- manage_veterans
- manage_community_events
- manage_historical_events
- manage_articles
- manage_media
- manage_tags
- view_audit_logs
- create_connection
- register_event
```

---

## 5. API ENDPOINTS CẦN XÂY DỰNG

### Auth
```
POST   /api/auth/register
POST   /api/auth/login            → trả về JWT
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/me
PUT    /api/auth/me
```

### Danh mục dùng chung
```
CRUD   /api/military-units        (có parent_id, phân cấp)
CRUD   /api/regions               (có parent_id, phân cấp)
CRUD   /api/historical-periods
```

### Đề tài 1
```
CRUD   /api/veterans
GET    /api/veterans/search       ?unit=&region=&period=&keyword=
GET    /api/veterans/{id}/service-history
CRUD   /api/service-history

GET    /api/veteran-connections
POST   /api/veteran-connections
PUT    /api/veteran-connections/{id}/status   (accepted|rejected)
GET    /api/veteran-connections/suggestions/{veteranId}

CRUD   /api/community-events
GET    /api/community-events/{id}/registrations
POST   /api/community-events/{id}/register
PUT    /api/event-registrations/{id}/status

GET    /api/dashboard/dt1         → thống kê tổng quan ĐT1
GET    /api/veterans/map          → danh sách CCB có tọa độ để hiển thị map
```

### Đề tài 2
```
CRUD   /api/historical-events
GET    /api/historical-events/{slug}       → dùng slug cho SEO
GET    /api/historical-events/{id}/figures
CRUD   /api/historical-figures

CRUD   /api/articles
GET    /api/articles/{slug}
POST   /api/articles/{id}/publish

CRUD   /api/tags
GET    /api/articles/related/{id}          → gợi ý bài viết cùng tag
GET    /api/historical-events/related/{id} → gợi ý sự kiện cùng tag

GET    /api/dashboard/dt2                  → thống kê CMS
```

### Upload
```
POST   /api/media/upload          → upload file, trả về url
DELETE /api/media/{id}
GET    /api/media?entityType=&entityId=
```

### Admin
```
GET    /api/users
PUT    /api/users/{id}/roles
PUT    /api/users/{id}/status     (active/inactive)
GET    /api/audit-logs
GET    /api/notifications
PUT    /api/notifications/{id}/read
```

---

## 6. CẤU TRÚC FRONTEND (React)

> **Legacy — thiết kế ban đầu.** Cấu trúc thực tế: `CCB_WEB/src/features/<role>/<feature>/` — xem `doc/folder_structure.md`.

### Folder structure (ban đầu)
```
src/
├── components/
│   ├── ui/                    ← shadcn/ui components
│   ├── layout/
│   │   ├── AdminLayout.tsx
│   │   ├── PublicLayout.tsx
│   │   └── AuthLayout.tsx
│   └── shared/                ← DataTable, MediaUploader, RichEditor, Map...
├── pages/
│   ├── auth/                  ← Login, Register, ForgotPassword
│   ├── admin/
│   │   ├── dt1/               ← Veterans, Units, Regions, Events, Connections
│   │   ├── dt2/               ← HistoricalEvents, Articles, Tags, Media
│   │   └── shared/            ← Users, AuditLogs, Dashboard
│   └── public/
│       ├── dt1/               ← VeteranList, VeteranDetail, Map, EventList
│       └── dt2/               ← Home, HistoricalEventPage, ArticleList, Timeline
├── hooks/                     ← useAuth, useVeterans, useArticles...
├── services/                  ← axios instances + API calls
├── store/                     ← auth state (zustand hoặc context)
├── types/                     ← TypeScript interfaces khớp với DB schema
└── lib/                       ← utils, zod schemas
```

### Routing (mục tiêu sản phẩm)
```
/login, /register, /forgot-password

/admin/dashboard
/admin/veterans              → CRUD hồ sơ CCB
/admin/veterans/:id
/admin/units                 → CRUD đơn vị
/admin/regions               → CRUD địa phương
/admin/periods               → CRUD giai đoạn lịch sử
/admin/community-events      → CRUD sự kiện cộng đồng
/admin/community-events/:id/registrations
/admin/connections           → Quản lý kết nối CCB
/admin/historical-events     → CRUD sự kiện lịch sử (ĐT2)
/admin/historical-events/:id
/admin/articles              → CRUD bài viết
/admin/tags                  → CRUD tags
/admin/media                 → Thư viện media
/admin/users                 → Quản lý tài khoản
/admin/audit-logs

/                            → Trang chủ công khai (ĐT2)
/veterans                    → Danh sách CCB
/veterans/:id                → Chi tiết hồ sơ CCB
/veterans/map                → Bản đồ phân bố
/events                      → Danh sách sự kiện cộng đồng
/events/:id                  → Chi tiết sự kiện + đăng ký
/history                     → Timeline lịch sử 1890-1975
/history/:slug               → Landing page sự kiện lịch sử
/news                        → Danh sách bài viết
/news/:slug                  → Chi tiết bài viết
/search                      → Tìm kiếm toàn hệ thống
/profile                     → Hồ sơ cá nhân + timeline hoạt động
```

### Routing thực tế (cập nhật 2026-06)

Code hiện tại trong `CCB_WEB/src/App.tsx` lệch một số điểm so với bảng trên — **ưu tiên route trong code** khi implement:

| Spec cũ | Thực tế | Ghi chú |
|---------|---------|---------|
| `/history` (timeline) | `/user/history` + `/history/:slug` (public) | Timeline/filter nằm trong portal user; landing sự kiện là route public |
| — | `/user/explore` | Trang chủ portal user (hero, stats) — không có trong spec ban đầu |
| — | `/user/library` | Thư viện số (bài viết, media theo sidebar) |
| — | `/user/connections` | Veteran tự phục vụ kết nối đồng đội |
| `/admin/veterans` | `/admin/users` (+ hồ sơ veteran trong profile) | CRUD veteran gắn user role, không có trang `/admin/veterans` riêng |
| `/register`, `/forgot-password` | Gộp tab trên `/login` | Một trang auth đa chế độ |

Cross-role (mọi user đăng nhập): `/profile`, `/notifications`.

Public portal (Phase D): `/`, `/history/:slug`, `/news`, `/search`, `/veterans`, `/events` — đã triển khai.

---

## 7. CẤU TRÚC BACKEND (ASP.NET Core 8)

> **Legacy tên project** (`VeteranSystem.API`). Code thực tế: `CCB_API/` — xem `doc/folder_structure.md`.

### Folder structure (ban đầu)
```
VeteranSystem.API/
├── Controllers/
│   ├── AuthController.cs
│   ├── VeteransController.cs
│   ├── ServiceHistoryController.cs
│   ├── MilitaryUnitsController.cs
│   ├── RegionsController.cs
│   ├── HistoricalPeriodsController.cs
│   ├── VeteranConnectionsController.cs
│   ├── CommunityEventsController.cs
│   ├── EventRegistrationsController.cs
│   ├── HistoricalEventsController.cs
│   ├── HistoricalFiguresController.cs
│   ├── ArticlesController.cs
│   ├── TagsController.cs
│   ├── MediaController.cs
│   ├── UsersController.cs
│   ├── AuditLogsController.cs
│   └── DashboardController.cs
├── Models/                    ← EF Core entities khớp với 22 bảng
├── DTOs/                      ← Request/Response DTOs
├── Services/                  ← Business logic
├── Repositories/              ← Data access layer
├── Validators/                ← FluentValidation
├── Middleware/
│   ├── JwtMiddleware.cs
│   └── AuditLogMiddleware.cs  ← Tự động ghi audit log
├── Data/
│   ├── AppDbContext.cs
│   └── Migrations/
└── Program.cs
```

### Yêu cầu kỹ thuật backend
- Tất cả API trả về chuẩn: `{ success, data, message, errors }`
- Pagination cho tất cả danh sách: `?page=1&pageSize=20`
- JWT access token (15 phút) + refresh token (7 ngày)
- Ghi audit log tự động khi có thay đổi dữ liệu quan trọng
- UUID primary key dùng `gen_random_uuid()` ở PostgreSQL
- Soft delete: thêm cột `deleted_at` thay vì xóa thật với các bảng quan trọng (veterans, articles, historical_events)

---

## 8. CÁC TÍNH NĂNG ĐẶC BIỆT CẦN CHÚ Ý

### Gợi ý kết nối CCB (nâng cao ĐT1)
Thuật toán: lấy tất cả service_history của CCB A, tìm các CCB khác có service_history trùng ít nhất 1 trong 3 tiêu chí (unit_id, region_id, period_id), sắp xếp theo số tiêu chí trùng giảm dần, loại bỏ những người đã kết nối.

### Media polymorphic
`media_files` dùng `entity_type` (string: "veteran", "community_event", "historical_event", "article") + `entity_id` (uuid) để gắn file vào bất kỳ bảng nào — không cần bảng junction riêng cho từng loại.

### Liên kết CCB với nhân vật lịch sử (cầu nối ĐT1-ĐT2)
`historical_figures.veteran_id` nullable: nếu null thì là nhân vật lịch sử nhập tay, nếu có giá trị thì liên kết với hồ sơ CCB thực trong hệ thống.

### Bản đồ phân bố
`regions.coordinates` lưu dạng "lat,lng". API `/api/veterans/map` trả về danh sách CCB kèm tọa độ từ service_history → regions để Leaflet render marker.

### SEO landing page
`historical_events.slug` và `articles.slug` dùng cho URL thân thiện. Frontend đọc theo slug thay vì id.

---

## 9. YÊU CẦU PHI CHỨC NĂNG

- CORS: chỉ cho phép origin của frontend
- Response pagination chuẩn: `{ data: [], total, page, pageSize, totalPages }`
- Tất cả datetime lưu UTC, frontend tự convert sang local
- Validate file upload: chỉ nhận jpg/png/gif/mp4/pdf, tối đa 50MB
- Tất cả input phải trim và validate trước khi lưu DB

---

## 10. THỨ TỰ IMPLEMENTATION

Làm theo thứ tự sau để đảm bảo dependency:

1. Database schema + EF Core migrations
2. Auth (register, login, JWT, RBAC)
3. Upload file (media)
4. Danh mục: military_units, regions, historical_periods
5. CRUD veterans + service_history
6. Tìm kiếm CCB
7. CRUD historical_events + historical_figures (ĐT2)
8. CRUD articles + tags (ĐT2)
9. CRUD community_events + event_registrations
10. Kết nối CCB (veteran_connections)
11. Dashboard & thống kê
12. Timeline, bản đồ, gợi ý kết nối, đề xuất nội dung (nâng cao)
13. Audit log UI, notification

---

## 11. CHỨC NĂNG VÀ FRONTEND PAGES (list_features.md)

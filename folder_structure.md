# CCB_system — Cấu trúc thư mục & hướng dẫn AI

Tài liệu **bắt buộc** khi làm việc trên repo này. Mô tả workspace, giải thích **từng vùng / loại file**, và checklist để AI/dev **sinh file đúng chỗ**.

---

## Cho AI agent — đọc trước khi code

Khi user đính kèm `RULES_FRONTEND.md` và/hoặc `RULES_BACKEND.md`, **vẫn phải đọc file này** (`CCB_system/folder_structure.md`) để biết **đặt file ở đâu**.

| Thứ tự đọc | File | Nội dung |
|------------|------|----------|
| 1 | **`folder_structure.md`** (file này) | Cây thư mục, vai trò từng loại file, checklist tạo module mới |
| 2 | `CCB_WEB/doc/RULES_FRONTEND.md` | TypeScript, React, CRUD, toast, theme, test |
| 3 | `CCB_API/doc/RULES_BACKEND.md` | ApiResponse, `messageKey`, validation, exception |

**Không** tạo file theo cấu trúc cũ (`src/pages/`, `src/hooks/`, `src/services/` gốc, `src/components/`). Repo **đã migrate** sang `features/<role>/<feature>/`.

**Quy tắc shared (nhớ nhanh):** component UI dùng bởi **≥ 2 page** → `shared`; **1 page** → trong feature (`.../components/` nếu chỉ là UI phụ).

---

## Tổng quan workspace

| Path | Vai trò |
|------|---------|
| `CCB_API/` | ASP.NET Core API |
| `CCB_WEB/` | React 19 + Vite + shadcn |
| `SETUP_GUIDE.md` | Cài đặt, chạy |
| `folder_structure.md` | Kiến trúc thư mục (file này) |
| `prompt_ai_agent.md` | Context bổ sung (nếu có) |

---

# CCB_API (backend)

## Cây thư mục

```
CCB_API/
├── Controllers/       # HTTP: route, auth attribute, gọi service, trả ApiResponse
├── Services/          # Nghiệp vụ + Interfaces/
├── Repositories/      # Truy vấn DB + Interfaces/
├── Models/            # Entity / domain model (EF)
├── DTOs/              # Request/response contract API
├── Data/              # DbContext, cấu hình DB
├── Validators/        # FluentValidation (theo feature: Users/, Auth/, …)
├── Constants/         # Hằng số, error catalog (ApiErrors, …)
├── Helpers/           # Helper thuần (không HTTP)
├── Middleware/        # Pipeline HTTP
├── Filters/           # Action filters
├── Mappings/          # Map entity ↔ DTO
├── Migrations/        # EF migrations
├── i18n/              # JSON message backend (vn, en)
├── doc/               # RULES_BACKEND, guides
└── tests/api/         # Script test API
```

## Từng folder — gồm gì, để làm gì

| Folder | Chứa | Không chứa |
|--------|------|------------|
| **Controllers** | `*Controller.cs` — action theo REST, `[Authorize]`, `Ok`/`Fail` chuẩn | Logic DB, validation dài |
| **Services** | `*Service.cs`, `Interfaces/I*Service.cs` — rule nghiệp vụ, orchestration | Raw SQL trong controller |
| **Repositories** | `*Repository.cs`, `Interfaces/I*Repository.cs` — query EF | Business rule phức tạp |
| **Models** | Class map bảng / quan hệ EF | DTO public API |
| **DTOs** | `Create*Request`, `Update*Request`, `*Response`, list query | Entity EF |
| **Validators** | `*Validator.cs` — rule + `messageKey` | Message tiếng Việt cứng |
| **Constants** | `ApiErrors`, mã lỗi, key i18n | |
| **Data** | `ApplicationDbContext`, config | |
| **Mappings** | AutoMapper / manual map profiles | |

## Luồng thêm API mới (AI)

Ví dụ entity `Notifications`:

1. `Models/Notification.cs` (nếu chưa có bảng)
2. `DTOs/Notifications/` — request/response
3. `Validators/Notifications/` — FluentValidation + key
4. `Repositories/` + `Interfaces/` — `INotificationRepository`
5. `Services/` + `Interfaces/` — `INotificationService`
6. `Controllers/NotificationsController.cs`
7. Key i18n: `CCB_API/i18n/*.json` + `CCB_WEB/src/i18n/*.json`
8. Frontend: feature `features/admin/notifications/` (xem phần WEB)

Chi tiết response/error: `CCB_API/doc/RULES_BACKEND.md`.

---

# CCB_WEB (frontend)

## Nguyên tắc kiến trúc

### 1. `features/<role>/<feature>/`

| Cấp | Ví dụ | Mục đích |
|-----|--------|----------|
| **role** | `public`, `admin`, `veteran`, `user` | Khớp route + layout (`/admin`, `/login`, …) |
| **feature** | `users`, `tags`, `dashboard` | Một nghiệp vụ — gom page, hook, service, types |

### 2. Một feature thường gồm

| File | Đặt tên | Làm gì |
|------|---------|--------|
| `*Page.tsx` | `UsersPage.tsx` | Trang route — điều phối UI, gọi hook |
| `use*List.ts` | `useUsersList.ts` | State list: load, search, pagination, refresh |
| `*Service.ts` | `usersService.ts` | Gọi HTTP (`apiClient`), map body |
| `*.types.ts` | `user.types.ts` | Type entity, form, query — khớp backend DTO |
| `components/` | (tùy) | UI **chỉ 1 page** feature dùng (vd. chart dashboard) |
| `*Dialog.tsx` | (tùy) | Modal chỉ feature đó (vd. `VeteranProfileDialog`) |

**Không** tạo `hooks/`, `services/`, `types/` ở gốc `src/`.

### 3. Quy tắc `shared`

**Page** = `*Page.tsx` hoặc dialog coi như một “màn” (vd. mở từ nhiều page).

| Số page dùng UI | Đặt tại |
|-----------------|---------|
| **1** | `features/<role>/<feature>/` hoặc `.../components/` |
| **≥ 2**, cùng role | `features/<role>/_shared/<nhóm>/` |
| **≥ 2**, khác role | `src/shared/<nhóm>/` |

### 4. Các vùng khác `features/`

| Path | Gồm gì | Để làm gì |
|------|--------|-----------|
| `ui/` | shadcn: `button.tsx`, `dialog.tsx`, … | Primitive UI — **không** logic nghiệp vụ |
| `layout/<role>/` | `AdminLayout.tsx`, `adminNav.ts` | `<Outlet />` + cấu hình menu sidebar |
| `shared/auth/` | `RequireAuth.tsx` | Guard route đăng nhập (nhiều khu sau này) |
| `core/api/` | `apiClient.ts`, `unwrapApi.ts`, `api.types.ts` | HTTP client + type `ApiResponse` chung |
| `lib/` | `appToast.ts`, `apiError.ts`, `authStorage.ts`, … | Util **không** gắn một feature |
| `theme/` | `colors.json`, `ThemeProvider.tsx` | Màu semantic — xem RULES §7.1 |
| `i18n/` | `vi.json`, `en.json`, `I18nProvider.tsx` | Dịch UI (`messageKey` từ API) |
| `styles/` | `index.css` | Tailwind / token global |
| `App.tsx`, `main.tsx`, `config.ts` | Entry, routes (hiện gom trong `App.tsx`) | Bootstrap app |

---

## Cây `src/` hiện tại (đã migrate)

```
CCB_WEB/src/
├── main.tsx                 # React root, ThemeProvider, I18n, BrowserRouter, AppToaster
├── App.tsx                  # Định nghĩa Routes (public + /admin/*)
├── config.ts                # VITE_API_URL, hằng cấu hình
│
├── ui/                      # shadcn (flat)
├── styles/index.css
├── lib/                     # appToast, apiError, authStorage, crudForm, utils, …
├── theme/
├── i18n/
├── core/api/
│   ├── apiClient.ts         # axios instance + Bearer token
│   ├── unwrapApi.ts         # bọc ApiResponse success/data
│   └── api.types.ts         # ApiResponse, PaginatedResponse, …
│
├── shared/auth/
│   └── RequireAuth.tsx      # Redirect login / kiểm tra admin
│
├── layout/admin/
│   ├── AdminLayout.tsx      # Gọi AppShellLayout + ADMIN_NAV_ITEMS
│   └── adminNav.ts          # Mục menu sidebar admin
│
└── features/
    ├── public/
    │   ├── auth/
    │   │   ├── LoginPage.tsx
    │   │   └── authService.ts
    │   └── landing/
    │       ├── LandingPage.tsx, LandingHeader.tsx, LandingFooter.tsx, LandingLogo.tsx
    │       ├── landingContent.ts, landing.css
    │
    └── admin/
        ├── _shared/
        │   ├── crud/        # Kit list admin (≥ 2 page) — xem bảng file bên dưới
        │   └── shell/       # Header, sidebar, footer, theme/lang switcher
        │
        ├── dashboard/       # DashboardPage + hooks + service + components chart
        ├── users/           # UsersPage, roles, media upload
        ├── veterans/        # Dialog hồ sơ TB + service history
        ├── tags/
        ├── periods/
        ├── units/
        ├── regions/
        ├── community-events/
        ├── event-registrations/
        ├── historical-events/
        ├── historical-figures/
        └── articles/
            # Mỗi feature (trừ dashboard/veterans): *Page, use*List, *Service, *.types.ts
```

### Route admin hiện có (`App.tsx`)

| Path | Feature folder |
|------|----------------|
| `/admin/users` | `features/admin/users/` |
| `/admin/dashboard` | `features/admin/dashboard/` |
| `/admin/tags` | `features/admin/tags/` |
| `/admin/periods` | `features/admin/periods/` |
| `/admin/units` | `features/admin/units/` |
| `/admin/regions` | `features/admin/regions/` |
| `/admin/community-events` | `features/admin/community-events/` |
| `/admin/event-registrations` | `features/admin/event-registrations/` |
| `/admin/historical-events` | `features/admin/historical-events/` |
| `/admin/historical-figures` | `features/admin/historical-figures/` |
| `/admin/articles` | `features/admin/articles/` |

---

## `features/admin/_shared/crud/` — từng file

Dùng chung cho **nhiều trang list admin** (users, tags, cms, events, …).

| File | Vai trò |
|------|---------|
| `AdminListPageShell.tsx` | Layout page list: header, toolbar, table, pagination |
| `DataTable.tsx` | Bảng generic + empty |
| `TableToolbar.tsx` | Search, filter, nút tạo mới |
| `PaginationControls.tsx` | Phân trang |
| `PageHeader.tsx` | Tiêu đề + mô tả page |
| `LoadingState.tsx` | Skeleton / loading |
| `EmptyState.tsx` | Không có dữ liệu |
| `CreateEditDialog.tsx` | Dialog form tạo/sửa |
| `DeleteConfirmDialog.tsx` | Xác nhận xóa |
| `AdminCrudDialogs.tsx` | Bundle 3 dialog từ `useAdminCrudForm` |
| `FormField.tsx` | Label + input + lỗi dưới ô |
| `TableRowActions.tsx` | Nút view/edit/delete |
| `adminActionsColumn.tsx` | Cột actions cho TanStack Table |
| `useAdminList.ts` | Hook list server-side: query, load, toast lỗi |
| `useAdminCrudForm.ts` | Hook form CRUD: validate, submit, delete, toast |
| `types.ts` | `PaginatedResult`, type dùng chung kit |
| `index.ts` | Barrel export — import `@/features/admin/_shared/crud` |

---

## `features/admin/_shared/shell/` — từng file

Chrome quanh mọi trang `/admin/*` (qua `AdminLayout`).

| File | Vai trò |
|------|---------|
| `AppShellLayout.tsx` | Khung: header + sidebar + `<Outlet />` + footer |
| `AppHeader.tsx` | Top bar, menu mobile, theme, lang, user |
| `AppSidebar.tsx` | Sidebar desktop |
| `AppSidebarDrawer.tsx` | Sidebar mobile (sheet) |
| `AppSidebarNav.tsx` | Render link từ `NavItem[]` |
| `AppFooter.tsx` | Footer admin |
| `ThemeToggle.tsx` | Đổi light/dark |
| `LanguageSwitcher.tsx` | vi / en |
| `UserMenuDropdown.tsx` | Menu user + logout |
| `types.ts` | `NavItem` |
| `index.ts` | Barrel export (tùy import) |

---

## `features/admin/dashboard/components/` — từng file

Chỉ **DashboardPage** dùng → **không** đưa lên `_shared`.

| File | Vai trò |
|------|---------|
| `StatCard.tsx` | Ô thống kê |
| `SimpleBarChart.tsx` | Biểu đồ cột |
| `ActivityTimeline.tsx` | Timeline hoạt động |
| `CommunityDistributionMap.tsx` | Bản đồ Leaflet |
| `vietnamMapUtils.ts` | Helper map / geo |

---

## Ví dụ feature chuẩn: `features/admin/tags/`

```
tags/
├── TagsPage.tsx           # Route page — columns, gọi useTagsList + useAdminCrudForm
├── useTagsList.ts         # List (thường bọc useAdminList / client list)
├── tagsService.ts         # GET/POST/PUT/DELETE /api/tags
├── tag.types.ts           # Tag, TagForm, query types
```

Import kit: `import { AdminListPageShell, FormField, … } from "@/features/admin/_shared/crud"`

---

## Checklist AI — feature admin CRUD mới

Ví dụ: `notifications` (đã có API backend).

1. **Tạo folder** `features/admin/notifications/` (chỉ file cần thiết, không scaffold thừa):
   - `NotificationsPage.tsx`
   - `useNotificationsList.ts`
   - `notificationsService.ts`
   - `notification.types.ts` — đọc DTO backend trước khi gõ type
2. **Không** copy `DataTable` vào feature — import `@/features/admin/_shared/crud`
3. **Route** — thêm `<Route>` trong `App.tsx` (hoặc `routes/admin.routes.tsx` khi đã tách)
4. **Menu** — thêm item trong `layout/admin/adminNav.ts`
5. **i18n** — key trong `src/i18n/vi.json`, `en.json`
6. UI chỉ 1 page → không tạo `features/admin/_shared/notifications/`

## Checklist AI — component UI

| Câu hỏi | Hành động |
|----------|-----------|
| Chỉ 1 page feature dùng? | `features/.../<feature>/components/Component.tsx` |
| ≥ 2 page admin? | `features/admin/_shared/crud/` hoặc `shell/` |
| ≥ 2 role (admin + veteran)? | `src/shared/...` |
| Nút/input shadcn? | `ui/` (CLI shadcn → alias `@/ui`) |

## Checklist AI — chỉ sửa backend

Tuân `RULES_BACKEND.md` + bảng folder API ở trên; sau đó cập nhật feature WEB tương ứng (service + types), **không** để path `src/services/` cũ.

---

## Quy ước đặt tên

| Vị trí | Quy ước |
|--------|---------|
| Role | `admin`, `veteran`, `user`, `public` |
| Feature folder | kebab-case: `community-events` |
| Page / component | PascalCase: `TagsPage.tsx` |
| Hook | `use` + PascalCase: `useTagsList.ts` |
| Service | camelCase + `Service`: `tagsService.ts` |
| Types file | `<entity>.types.ts` |
| Role shared | `_shared` (tránh nhầm `src/shared`) |

---

## Alias import (`@/` → `src/`)

| Import | Path |
|--------|------|
| `@/ui/button` | `src/ui/button.tsx` |
| `@/features/admin/tags/TagsPage` | feature page |
| `@/features/admin/_shared/crud` | barrel CRUD |
| `@/layout/admin/AdminLayout` | layout |
| `@/shared/auth/RequireAuth` | guard |
| `@/core/api/apiClient` | HTTP |
| `@/lib/appToast` | util |

Trong cùng feature: ưu tiên relative `./useTagsList`, `./tagsService`.

---

## Bảng quyết định nhanh

| Loại | Đặt tại |
|------|---------|
| shadcn primitive | `ui/` |
| Trang + hook + API 1 nghiệp vụ admin | `features/admin/<feature>/` |
| Kit bảng / form list (≥ 2 page admin) | `features/admin/_shared/crud/` |
| Header, sidebar admin | `features/admin/_shared/shell/` |
| Chart chỉ dashboard | `features/admin/dashboard/components/` |
| Login, landing | `features/public/auth/`, `features/public/landing/` |
| Guard đăng nhập | `shared/auth/` |
| Layout + menu | `layout/admin/` |
| axios, ApiResponse type | `core/api/` |
| Toast, lỗi API helper | `lib/` |
| Controller / Service / DTO | `CCB_API/` theo bảng API ở trên |

---

## Trạng thái tài liệu

| Mục | Ghi chú |
|-----|---------|
| CCB_WEB `src/` | **Đã migrate** — khớp cây trong doc |
| `routes/`, `app/providers.tsx` | Chưa tách — routes vẫn trong `App.tsx` |
| `features/veteran/`, `features/user/` | Kế hoạch sau |
| CCB_API | Layer .NET như cây trên |

**Tham chiếu thêm:** `CCB_WEB/doc/RULES_FRONTEND.md`, `CCB_API/doc/RULES_BACKEND.md`, `CCB_WEB/doc/admin/clone_crud_page_checklist.md`.

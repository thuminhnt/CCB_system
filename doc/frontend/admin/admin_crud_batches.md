# Admin CRUD — Kế hoạch theo lô

Tài liệu theo dõi triển khai trang admin. Mẫu: `UsersPage` + shared `admin-crud` + hooks (`useApiAdminList`, `useClientAdminList`).

**Rule:** `CCB_WEB/doc/RULES_FRONTEND.md` (§7.1 màu, §9.1 FormField + toast, §12 test).

**Checklist mỗi trang:** `clone_crud_page_checklist.md`

---

## Trạng thái chung

| Hạng mục | Trạng thái |
|----------|------------|
| Shared UI (`PageHeader`, `DataTable`, …) | ✅ |
| `useApiAdminList` / `useClientAdminList` | ✅ |
| `AdminListPageShell` | ✅ |
| `UsersPage` (đặc biệt: role read-only, tạo user) | ✅ |

---

## Lô 0 — Nền (xong trước khi copy hàng loạt)

- [x] `useApiAdminList` — list có phân trang server (Users, Veterans, …)
- [x] `useClientAdminList` — list API trả về full array, lọc/phân trang client (Tags, Periods, …)
- [x] `AdminListPageShell` — layout table + toolbar + pagination
- [x] `clone_crud_page_checklist.md`
- [x] Doc lô này

---

## Lô A — CRUD đơn giản (client list)

API: `GET` full list, admin `POST/PUT/DELETE`. Ưu tiên làm **một lô / một phiên**.

| # | Trang | Route | API | Trạng thái |
|---|--------|-------|-----|------------|
| A1 | Tags | `/admin/tags` | `/api/tags` | ✅ |
| A2 | Historical periods | `/admin/periods` | `/api/historical-periods` | ✅ |
| A3 | Military units | `/admin/units` | `/api/military-units` | ✅ |
| A4 | Regions | `/admin/regions` | `/api/regions` | ✅ |

**Mỗi trang:** `*Service.ts` → `*Page.tsx` (`useClientAdminList` + `useAdminCrudForm` + `AdminCrudDialogs` — mẫu `TagsPage`) → i18n → menu → test build + 1 flow create/edit/delete.

**Lô A (4/4):** Tags, Periods, Units, Regions — đã refactor stack CRUD gọn (§4.1 `RULES_FRONTEND.md`).

---

## Lô B — Veterans (DT1 core)

| # | Trang | Route | API | Trạng thái |
|---|--------|-------|-----|------------|
| B1 | Veterans | `/admin/veterans` | `/api/veterans` | ✅ |
| B2 | Service history | dialog trong B1 | `/api/service-history` | ✅ |

**Mỗi trang:** `veteransService` + `useVeteransList` (`useApiAdminList`) → `VeteransPage` → `ServiceHistoryDialog` → i18n → menu → test.

---

## Lô C — Sự kiện & đăng ký

| # | Trang | Route | API | Trạng thái |
|---|--------|-------|-----|------------|
| C1 | Community events | `/admin/community-events` | `/api/community-events` | ✅ |
| C2 | Event registrations | `/admin/event-registrations` | `/api/community-events/{id}/registrations` + `PUT .../event-registrations/{id}/status` | ✅ |

**Mỗi trang:** service → hook → page → i18n → menu. C2: chọn sự kiện → list client → sửa trạng thái.

---

## Lô D — CMS (DT2)

| # | Trang | Route | API | Trạng thái |
|---|--------|-------|-----|------------|
| D1 | Historical events | `/admin/historical-events` | `/api/historical-events` | ✅ |
| D2 | Historical figures | `/admin/historical-figures` | `/api/historical-events/{id}/figures` + CRUD figures | ✅ |
| D3 | Articles | `/admin/articles` | `/api/articles` | ✅ Publish / unpublish |

**Mỗi trang:** service → hook → page → i18n → menu. D1/D3: `useApiAdminList` + publish. D2: chọn sự kiện + `useHistoricalFiguresList`.

---

## Lô E — Khác (không CRUD thuần)

| # | Trang | Route | Pattern | Trạng thái |
|---|--------|-------|---------|------------|
| E1 | Media | `/admin/media` | Upload + library | ⬜ |
| E2 | Connections | `/admin/connections` | Duyệt / từ chối | ⬜ |
| E3 | Audit logs | `/admin/audit-logs` | Read-only list | ⬜ |
| E4 | Notifications | `/admin/notifications`, `/user/notifications` | Cross-role, header — §14.1 | ✅ |
| E5 | Dashboard | `/admin/dashboard` | DT1/DT2 stats + map | ✅ |

`Users` — ✅ xong (ngoài lô, case đặc biệt).

---

## Test sau mỗi lô

1. `cd CCB_WEB && npm run build`
2. API: `cd CCB_API && dotnet run --urls "http://localhost:5062"`
3. Login admin → thử từng menu lô vừa xong
4. (Tuỳ chọn) `CCB_API/tests/api/test_all_apis.ps1`

---

## Thứ tự đề xuất

```
Lô 0 → Lô A (4 trang) → Lô B → Lô C → Lô D → Lô E
```

Prompt mẫu cho AI:

> Làm **Lô A** trong `doc/admin/admin_crud_batches.md`. Tuân `RULES_FRONTEND.md` và `clone_crud_page_checklist.md`. Dùng `useClientAdminList` + `AdminListPageShell`. Cập nhật bảng trạng thái khi xong.

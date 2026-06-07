# Checklist: clone trang Admin CRUD mới

Copy từ **lô A** (`TagsPage` / `PeriodsPage` — client list + stack CRUD) hoặc `UsersPage` (server list đặc biệt). Lô B: `VeteransPage` + `ServiceHistoryDialog`. **Không** mock data.

## 1. Service — `src/services/<entity>Service.ts`

- [ ] `fetchAll` hoặc `fetchPage` (khớp API backend)
- [ ] `create` / `update` / `delete` (nếu API có)
- [ ] Dùng `apiClient` + `ApiResponse<T>`
- [ ] Throw / để caller bắt lỗi cho toast / `parseApiFieldErrors`

## 2. Types — `src/types/<entity>.ts` (nếu cần)

- [ ] Khớp DTO backend (camelCase JSON)

## 3. Hook list + CRUD form

- [ ] API phân trang server → `useApiAdminList({ fetchPage, loadFailedKey: "..." })`
- [ ] API trả full list → `useClientAdminList({ fetchAll, searchKeys, loadFailedKey })`
- [ ] Create/edit/delete → `useAdminCrudForm` + `AdminCrudDialogs` + `adminActionsColumn` (xem `TagsPage`)

## 4. Page — `src/pages/admin/<entity>/<Entity>Page.tsx`

- [ ] `AdminListPageShell` + `columns` + `adminActionsColumn`
- [ ] `renderForm` + `AdminCrudDialogs` (không copy 3 dialog + submit handlers)
- [ ] `FormField` + validate trong `useAdminCrudForm`
- [ ] Parent select (nếu có): dùng `crud.editingId` + `list.allItems` loại trừ self — xem `RegionsPage` / `UnitsPage`

## 5. i18n — `vi.json` + `en.json`

- [ ] `page_title`, `page_description`, `create_title`, `fields.*`, `empty_*`, `create_success`, …

## 6. Route + menu

- [ ] `App.tsx`: route `/admin/...`
- [ ] `AdminLayout.tsx`: `NAV_ITEMS` + `menu.*` key

## 7. Test (bắt buộc — RULES §12)

- [ ] `npm run build` pass
- [ ] API chạy `http://localhost:5062`
- [ ] Login admin → list có data
- [ ] Create / edit / delete (nếu có) — toast + field errors đúng chỗ

## Tham chiếu file

| Vai trò | File |
|---------|------|
| List server-side | `hooks/useUsersList.ts`, `hooks/useVeteransList.ts` + `useApiAdminList` |
| List client-side | `hooks/useClientAdminList`, `hooks/useTagsList.ts` |
| Layout shell | `components/shared/admin-crud/AdminListPageShell.tsx` |
| CRUD gọn (client list) | `catalog/TagsPage.tsx`, `PeriodsPage.tsx`, `RegionsPage.tsx`, `UnitsPage.tsx` |
| Form + toast (đặc biệt) | `pages/admin/shared/UsersPage.tsx` |
| Service history (nested) | `pages/admin/veterans/ServiceHistoryDialog.tsx` |
| Events (server list) | `hooks/useCommunityEventsList.ts` + `pages/admin/events/CommunityEventsPage.tsx` |
| Registrations (client list) | `hooks/useEventRegistrationsList.ts` + `pages/admin/events/EventRegistrationsPage.tsx` |
| CMS events / articles (server list) | `pages/admin/cms/HistoricalEventsPage.tsx`, `ArticlesPage.tsx` |
| CMS figures (per event) | `pages/admin/cms/HistoricalFiguresPage.tsx` |
| Lỗi API field | `lib/apiError.ts` → `parseApiFieldErrors` |

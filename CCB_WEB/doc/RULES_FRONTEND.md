# RULES_FRONTEND

Bộ rule cho frontend React (TypeScript, CRUD, toast, theme, test). **Không thay thế** tài liệu cấu trúc thư mục.

## 0. Đọc file nào trước (bắt buộc cho AI)

User thường đính kèm rule này cùng `CCB_API/doc/RULES_BACKEND.md`. **Vẫn phải đọc thêm:**

| Thứ tự | File | Nội dung |
|--------|------|----------|
| **1** | [`CCB_system/folder_structure.md`](../../folder_structure.md) | Đặt file ở đâu: `features/<role>/<feature>/`, `_shared`, `ui/`, `core/api/` — **không** dùng `src/pages/`, `src/hooks/`, `src/services/` gốc |
| **2** | File này (`RULES_FRONTEND.md`) | Cách viết code: type, CRUD, toast, theme, test |
| 3 | `CCB_API/doc/RULES_BACKEND.md` | Contract API khi làm service/types |

Mọi path trong doc này dùng **cấu trúc đã migrate** (ví dụ `@/features/admin/_shared/crud`, không `@/components/shared/admin-crud`).

Nội dung áp dụng cho TSX, hooks, component structure, styling, và UI library theo hướng dễ mở rộng.

## 1. Mục tiêu

- Giữ code frontend nhất quán, dễ đọc, dễ bảo trì.
- Ưu tiên typed safety trong TypeScript.
- Tách rõ UI, state, data fetching, và business logic.
- Viết component nhỏ, reusable, có thể ghép lại thành page hoàn chỉnh.
- **Code gọn, clean, dễ tái sử dụng** — ưu tiên pattern như `UsersPage` (§4.1, §9.2), không copy-paste dài.
- UI phải responsive, sạch, và phù hợp với hệ thống admin/dashboard.

## 2. Khi sử dụng

Dùng tài liệu này khi:

- tạo mới component, page, hook, service, hoặc util
- refactor frontend code
- review chất lượng code frontend
- tạo CRUD page, table, form, dialog, pagination, filter
- chuẩn hóa style cho React + TypeScript + SCSS/Tailwind/shadcn

## 3. Quy tắc TypeScript

- Dùng `const` mặc định; chỉ dùng `let` khi thật sự cần.
- Tránh `any`.
- Khai báo type rõ ràng cho props, state, API response, DTO và function return khi cần.
- Ưu tiên `interface` cho contract public, `type` cho union hoặc utility type.
- Không dùng biến hoặc hàm không cần thiết.
- Không để logic phức tạp nằm trong JSX nếu có thể tách ra helper/hook.
- Tên biến và hàm phải rõ nghĩa, action-oriented.
- Không tạo file hay function quá lớn nếu có thể tách nhỏ hơn.

## 4. Quy tắc React component

- Component phải có trách nhiệm rõ ràng.
- Page component chỉ nên điều phối layout, state chính, và data fetching.
- Nên tách các phần như:
  - header
  - toolbar
  - table
  - pagination
  - dialog/form
  - confirm dialog
  - empty state
  - loading state
- Khi logic phức tạp, tách ra custom hook hoặc component con.
- Tránh lặp code giữa các page CRUD.
- Nếu một component bắt đầu chứa quá nhiều state, nên tách state ra hook hoặc context.

## 4.1 Code gọn, clean, dễ tái sử dụng

Mục tiêu: mỗi page **ngắn, đọc nhanh**, phần lặp lại gom vào **base theo lớp** (composition), không một file “CRUD god component”.

### Có thể gom một `AdminCrudPage` config không?

Có — nhưng **không khuyến nghị** làm default:

| Cách | Ưu | Nhược |
|------|-----|--------|
| **Một base `<AdminCrudPage fields={...} />`** | Page ~30 dòng | Config phình to; khó custom cột (badge, link, publish), form đặc biệt (datetime, chọn event) |
| **Lớp composition (đang dùng)** | Linh hoạt, TypeScript rõ | Page vẫn ~120–180 dòng với entity đơn giản |

Dự án CCB có Users (lock/unlock), Events (datetime), Figures (list theo event) → **base theo lớp** phù hợp hơn inheritance một class.

### Tháp tái sử dụng (từ dưới lên)

```
Service (*Service.ts)
    ↓
useClientAdminList / useApiAdminList     ← list, search, pagination, toast lỗi load
    ↓
useAdminCrudForm                         ← form, validate, submit, delete, toast CRUD
    ↓
AdminListPageShell                       ← layout list (header, toolbar, table)
AdminCrudDialogs + adminActionsColumn    ← JSX lặp (3 dialog + cột actions)
    ↓
<Entity>Page.tsx                         ← CHỈ phần khác entity: columns, renderForm, validate, API map
```

### Nguyên tắc

- **Page = điều phối**, không chứa logic API dài trong JSX.
- **Không lặp** layout / submit / toast / 3 dialog; chỉ viết **field form + cột + rule validate**.
- CRUD chuẩn: `useAdminCrudForm` + `AdminCrudDialogs` + `adminActionsColumn` (lô A: `TagsPage`, `PeriodsPage`, `RegionsPage`, `UnitsPage`).
- Type list: `PaginatedResult` (`features/admin/_shared/crud/types.ts`); query list: `AdminListQuery` (`useAdminList.ts`) — không duplicate `CrudQuery`.
- Trang đặc biệt: giữ shell + hook list; CRUD tùy biến (không ép vào config base).
- File CRUD đơn giản: **~120–180 dòng** sau khi dùng đủ lớp; entity phức tạp có thể dài hơn.

### Mẫu tham chiếu

| Lớp | File |
|-----|------|
| Page CRUD gọn | `features/admin/tags/TagsPage.tsx` |
| CRUD hook | `features/admin/_shared/crud/useAdminCrudForm.ts` |
| Dialog bundle | `features/admin/_shared/crud/AdminCrudDialogs.tsx` |
| Cột actions | `features/admin/_shared/crud/adminActionsColumn.tsx` |
| Layout list | `features/admin/_shared/crud/AdminListPageShell.tsx` |
| Page đặc biệt | `features/admin/users/UsersPage.tsx` |
| List hooks | `features/admin/_shared/crud/useAdminList.ts`, `features/admin/<feature>/use*List.ts` |
| Clone trang | `doc/admin/clone_crud_page_checklist.md` |
| Cấu trúc folder | `CCB_system/folder_structure.md` |

### Trang CRUD mới — chỉ thêm (trong `features/admin/<feature>/`)

1. `<entity>Service.ts` — cùng folder feature
2. `use<Entity>List.ts` — bọc `useAdminList` / client list
3. `<Entity>Page.tsx` — columns + dialogs
4. `<entity>.types.ts` — khớp backend DTO
5. i18n keys + route trong `App.tsx` + mục `layout/admin/adminNav.ts`

Phần còn lại **import** `@/features/admin/_shared/crud` — không copy kit bảng vào feature.

## 5. Quy tắc hooks và async flow

- Dùng `async/await` cho flow bất đồng bộ.
- Xử lý loading, error, success rõ ràng.
- Không nhét quá nhiều side effect trong một hook nếu có thể chia nhỏ.
- Khi fetch dữ liệu, nên có:
  - loading state
  - error state
  - empty state
  - refresh/reload function
- Nếu có nhiều request phụ thuộc nhau, giữ flow rõ ràng và dễ kiểm soát.
- Không gọi API trực tiếp rải rác trong nhiều component nếu có thể gom vào service/hook.

## 5.1 Rule dữ liệu thật

- Không tạo mock data dưới bất kỳ hình thức nào trong luồng frontend chính thức.
- Không hard-code danh sách giả trong component, hook, page, dialog, table, hoặc form.
- Tất cả dữ liệu hiển thị phải lấy từ backend cung cấp qua API.
- Nếu API chưa có dữ liệu thật, phải chờ backend hoàn thiện hoặc làm việc với contract/API stub phía backend, không được dựng dữ liệu giả ở frontend.
- Không dùng mock cho demo nội bộ nếu nó có thể đi lẫn vào luồng production.
- Mọi màn hình, table, form, và dialog phải thiết kế để nhận data thực từ backend ngay từ đầu.

## 5.2 Quy tắc lấy dữ liệu từ backend

- Frontend không được truy cập PostgreSQL trực tiếp.
- Tất cả dữ liệu phải đi theo luồng: PostgreSQL -> Backend API -> Frontend.
- Mỗi màn hình phải có endpoint API rõ ràng, không lấy data từ file tĩnh hoặc JSON giả.
- Khi API trả về lỗi, frontend phải hiển thị theo `messageKey` thay vì text cứng.
- Khi backend chưa sẵn, phải chờ hoặc thống nhất contract API với backend, không tự dựng data.

## 5.3 Quy tắc khớp model/service với backend

- Model và service ở frontend **phải khớp** với contract của backend.
- Không tự suy đoán cấu trúc request/response.
- Nếu chưa chắc chắn, **bắt buộc** đọc backend (DTOs, Controllers, Services, hoặc Swagger) rồi mới generate type/service.
- Khi backend thay đổi DTO hoặc field, frontend phải update lại type và mapping tương ứng.

## 6. Quy tắc JSX / template

- JSX phải dễ đọc, không để logic dài ngay trong markup.
- Điều kiện render nên ngắn gọn; nếu phức tạp, tách ra biến hoặc component con.
- Danh sách phải có `key` ổn định.
- Không lồng JSX quá sâu nếu có thể tách block.
- Với action trong table, nên dùng icon button thay vì chữ nếu mục tiêu là giao diện gọn.
- Với CRUD admin, table là trung tâm, các action phụ nên gom vào menu hoặc dialog khi phù hợp.

## 7. Quy tắc styling

- Ưu tiên SCSS module, SCSS component, Tailwind, hoặc hệ style đang dùng của project.
- **Màu:** xem **§7.1** — không rải màu trong component/page; quy định tại `colors.json`, áp qua `ThemeProvider`.
- Layout phải responsive từ desktop xuống mobile.
- Không lạm dụng `!important`.
- Không nhét toàn bộ style vào một file quá lớn nếu có thể tách.
- Tránh style trùng lặp giữa các component.

## 7.1 Theme colors (JSON + ThemeProvider)

Màu **không** nằm rải rác trong component hay page. Quy trình:

1. **Khai báo** → `src/theme/colors.json` (`light`, `dark`, `radius`).
2. **Áp biến CSS** → `applyThemeColors()` trong `src/theme/applyThemeColors.ts`.
3. **Đổi theme** → `ThemeProvider` gọi `applyThemeColors(resolvedTheme)`; `main.tsx` gọi lần đầu khi load.
4. **Dùng UI** → class Tailwind semantic (`bg-primary`, …) map qua `src/styles/index.css` `@theme inline`.

Sửa `light` / `dark` trong JSON → reload app. **Không** hard-code `oklch(...)` / `#hex` / `rgb()` trong component.

### Bảng class gợi ý

| Ý nghĩa | Class ví dụ |
|---------|-------------|
| Nền trang | `bg-background`, `text-foreground` |
| Thương hiệu / nút chính | `bg-primary`, `text-primary-foreground` |
| Lỗi / xóa | `bg-destructive`, `text-destructive` |
| Thành công (toast, badge) | `bg-success`, `text-success` |
| Viền, input | `border-border`, `bg-input` |

```tsx
<Button className="bg-primary text-primary-foreground">Lưu</Button>
<p className="text-destructive">Lỗi field</p>
```

### Thêm token màu mới

1. Thêm key trong `colors.json` (cả `light` và `dark`).
2. Thêm trong `src/styles/index.css` → `@theme inline`:
   ```css
   --color-ten-token: var(--ten-token);
   ```
3. Dùng `bg-ten-token` / `text-ten-token` trong component.

### Đọc màu trong TypeScript (hiếm khi cần)

```ts
import { getThemePalette, themeColors } from "@/theme/applyThemeColors";
```

### File liên quan

| File | Vai trò |
|------|---------|
| `src/theme/colors.json` | Nguồn màu duy nhất |
| `src/theme/applyThemeColors.ts` | Ghi `--primary`, … lên `:root` |
| `src/theme/ThemeProvider.tsx` | Light/dark + gọi `applyThemeColors` |
| `src/main.tsx` | Áp màu trước render |
| `src/styles/index.css` | Map token → Tailwind |

## 7.2 Spinner trong nút submit (Lưu, Đăng nhập, …)

Loading trên **nút hành động chính** (đăng nhập, đăng ký, Lưu, Tạo, Cập nhật trong dialog/form) dùng `@/ui/spinner` — **không** tự `Loader2` / `animate-spin` rải rác trong page.

### Khi nào dùng

| Vị trí | Spinner | Ghi chú |
|--------|---------|---------|
| Nút submit form / auth (`LoginPage`, dialog CRUD) | **Có** — đặt **cạnh** nhãn nút | `disabled={loading}` khi đang gọi API |
| Bảng list đang tải | **Không** | Dùng `LoadingState` (skeleton) trong `AdminListPageShell` — §9.2 |
| Vùng nội dung / map / overlay | Tùy chọn | `<Spinner />` giữa khung, không nhét vào `Button` |

### Quy tắc bắt buộc

- Spinner nằm **trong** `<Button>`, **trước** chữ nhãn (bên trái trong LTR), dùng `data-icon="inline-start"` (khớp gap của `Button` shadcn).
- **Giữ** text nút khi loading (ví dụ `Đang đăng nhập…`, `Đang lưu…`) — **không** chỉ hiện spinner, **không** ẩn nhãn.
- Chỉ render spinner khi `loading === true`; nút luôn `disabled` khi đang submit.
- **Không** dùng `Loader2` trực tiếp trong feature — import `Spinner` từ `@/ui/spinner`.

### Mẫu chuẩn

```tsx
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

<Button type="submit" disabled={loading} className="w-full">
  {loading && <Spinner data-icon="inline-start" />}
  {loading ? t("auth.logging_in") : t("auth.login_button")}
</Button>
```

Dialog Lưu / Tạo (trong `AdminCrudDialogs` hoặc footer form tương tự):

```tsx
<Button type="submit" disabled={crud.isSubmitting}>
  {crud.isSubmitting && <Spinner data-icon="inline-start" />}
  {crud.isSubmitting ? t("common.loading") : t("common.save")}
</Button>
```

Kích thước mặc định `size-4`; đổi bằng `className` trên `Spinner` nếu nút `size="lg"`.

### File liên quan

| File | Vai trò |
|------|---------|
| `src/ui/spinner.tsx` | Spinner tái sử dụng toàn app |
| `src/ui/button.tsx` | Nút shadcn (`gap-2`, hỗ trợ icon inline) |
| `features/public/auth/LoginPage.tsx` | Đăng nhập / đăng ký |
| `features/admin/_shared/crud/AdminCrudDialogs.tsx` | Nút Lưu dialog CRUD |

## 8. Quy tắc UI library

- Nếu dự án đang dùng shadcn/ui, ưu tiên component của shadcn cho form, dialog, dropdown, button, input, table helpers.
- Spinner submit: **§7.2** — `@/ui/spinner` trong nút, cạnh nhãn.
- Nếu dự án có thư viện UI khác, giữ nhất quán theo stack hiện tại.
- Không kết hợp quá nhiều UI library trong cùng một màn hình nếu không cần thiết.
- Action trong table nên ưu tiên icon + tooltip/aria-label.
- Các hành động nguy hiểm như delete phải có confirm dialog.

## 9. Quy tắc cho page admin CRUD

Một page CRUD chuẩn nên có:

- header
- search/filter/sort toolbar
- table danh sách
- pagination
- create/edit form
- delete confirmation
- loading state
- empty state
- refresh/reload action nếu cần

Nguyên tắc:

- Data fetching và state điều khiển page phải rõ ràng.
- Table không nên tự ôm toàn bộ business logic.
- Dialog tạo/sửa nên tái sử dụng được.
- Phân chia lỗi / thành công: xem **§9.1** (`FormField` + `appToast`).
- Kế hoạch trang admin theo lô: `doc/admin/admin_crud_batches.md` — checklist clone: `doc/admin/clone_crud_page_checklist.md`.
- Code gọn, tái sử dụng: **§4.1** — lô A: `TagsPage`; server/đặc biệt: `UsersPage` + `AdminListPageShell`.
- Icon actions như view/edit/delete nên nằm ở cột cuối.

## 9.2 Skeleton page CRUD (client list — lô A)

```tsx
const list = useTagsList(); // bọc useClientAdminList
const crud = useAdminCrudForm<TagForm, Tag>({
  emptyForm,
  validate: (form) => ({ ... }),
  mapEntityToForm: (tag) => ({ ... }),
  onCreate: async (form) => { await createTag(...); },
  onUpdate: async (id, form) => { await updateTag(id, ...); },
  onDelete: async (id) => { await deleteTag(id); },
  toastKeys: { createSuccess: "tags.create_success", ... },
  refresh: list.refresh,
});

return (
  <AdminListPageShell list={list} columns={columns} onCreate={crud.openCreate} ...>
    <AdminCrudDialogs crud={crud} renderForm={renderForm} ... />
  </AdminListPageShell>
);
```

- Submit/toast/API errors: trong `useAdminCrudForm` — page không copy handlers.
- Validation field: `FormField` + `validate` callback; API field errors qua hook.

## 9.1 Phân chia hiển thị lỗi và thành công (FormField + Toast)

Mọi page/form **bắt buộc** tuân theo bảng dưới. Không dùng banner đỏ trên cả trang cho lỗi API hoặc thông báo thành công.

### Bảng quy tắc

| Loại | Cách hiển thị | Ví dụ |
|------|----------------|-------|
| Validation form (thiếu email, mật khẩu ngắn, xác nhận không khớp…) | **Dưới ô input** qua `FormField` | Dialog thêm/sửa user |
| Lỗi API / lưu thất bại / tải list lỗi / đăng nhập sai | **Toast đỏ** (`appToast.error`) | `Network Error`, email trùng (không map được field) |
| Tạo / sửa / khóa / kích hoạt **thành công** | **Toast xanh** (`appToast.success`) | Đã tạo user, đã lưu trạng thái |

### Validation dưới ô input — `FormField`

- Component: `features/admin/_shared/crud/FormField.tsx` (export từ `@/features/admin/_shared/crud`).
- Mỗi ô: `label` + `children` (Input/Select) + prop `error` (chuỗi i18n, hiển thị `text-destructive` dưới input).
- Validate **client** trước khi submit; gán lỗi theo tên field (`fullName`, `email`, `password`, …).
- Lỗi **API theo field**: dùng `parseApiFieldErrors()` từ `@/lib/apiError` — map `Password` → `password`, `Email` → `email`, v.v.
- Khi user sửa ô đó → xóa lỗi field tương ứng (không giữ lỗi cũ).

```tsx
import { FormField } from "@/features/admin/_shared/crud";

<FormField
  label={t("users.fields.email")}
  htmlFor="create-email"
  error={fieldErrors.email}
>
  <Input
    id="create-email"
    aria-invalid={!!fieldErrors.email}
    value={email}
    onChange={(e) => patchForm({ email: e.target.value })}
  />
</FormField>
```

### Toast chung — `appToast`

- Thư viện: [sonner](https://sonner.emilkowal.ski/) (`richColors` → success xanh, error đỏ).
- API: `src/lib/appToast.ts`
- Host: `src/ui/sonner.tsx` — `<AppToaster />` mount trong `src/main.tsx` (theo theme light/dark).

```ts
import { appToast } from "@/lib/appToast";

appToast.success(t("users.create_success")); // xanh
appToast.error(formatApiError(err, t, "users.save_failed")); // đỏ
appToast.info(t("common.some_hint")); // tùy chọn
```

- Message lỗi API: ưu tiên `formatApiError()` / `parseApiFieldErrors()` + key i18n (`validation.*`, `auth.email_already_used`, …) trong `src/i18n/vi.json`, `en.json`.
- **Không** hiển thị toast cho lỗi đã gán vào `FormField` (tránh trùng). Chỉ toast khi lỗi chung hoặc không gắn được field.

### Luồng gợi ý khi submit form

1. Validate client → set state lỗi từng field → dừng, **không** gọi API.
2. Gọi API thành công → `appToast.success` → đóng dialog → refresh list.
3. API 400 validation → `parseApiFieldErrors` → set lỗi dưới input; nếu không có field → `appToast.error`.
4. API lỗi khác (500, mạng) → `appToast.error` (message từ `formatApiError`).

### Không được

- Banner / `<p className="text-destructive">` trên cả page cho lỗi tải list, lưu, đăng nhập (đã thay bằng toast).
- Toast cho lỗi “mật khẩu tối thiểu 6 ký tự” khi đã có thể hiện dưới ô `password`.
- Hard-code tiếng Việt/Anh trong toast — luôn qua `t()`.

### Tham chiếu triển khai

| File | Vai trò |
|------|---------|
| `features/admin/users/UsersPage.tsx` | FormField + toast (users CRUD) |
| `features/public/auth/LoginPage.tsx` | Toast lỗi đăng nhập |
| `features/admin/users/useUsersList.ts` | Toast khi tải danh sách lỗi |
| `lib/apiError.ts` | `formatApiError`, `parseApiFieldErrors` |

## 10. Quy tắc đặt tên

- Component: PascalCase.
- Hook: bắt đầu bằng `use`.
- Variable/function: camelCase.
- Constant: SCREAMING_SNAKE_CASE.
- File/folder: kebab-case hoặc theo convention hiện có của project.
- Tên function nên là động từ hoặc cụm động từ, ví dụ `fetchUsers`, `openEditDialog`, `handleDelete`.

## 11. Quy tắc review code

Khi review frontend code, kiểm tra:

- type đã rõ chưa
- model/service có khớp backend không (DTO, field, status, paging)
- component có bị quá lớn không
- JSX có quá rối không
- logic fetch/state có bị lặp không
- style có responsive không
- có hard-code màu/text không
- có mock data hoặc data giả trong luồng frontend không
- action icon đã có tooltip hoặc aria-label chưa
- form/dialog/table có tái sử dụng được không
- lỗi validation có nằm dưới input (`FormField`) đúng §9.1 không
- lỗi/thành công chung có dùng `appToast` thay vì banner trang không
- nút submit (login, lưu dialog) có `Spinner` cạnh nhãn đúng §7.2, không `Loader2` inline
- page CRUD có dùng `AdminListPageShell` + hook list chung, không copy nguyên khối layout từ Users
- file page có gọn không (~service + hook + shell + form), tránh trùng code không cần thiết

## 12. Quy tắc kiểm thử bắt buộc sau khi sửa code

Sau **mỗi lần** sửa code frontend (component, hook, service, i18n, config), **bắt buộc** chạy kiểm thử và **chỉ coi là hoàn thành** khi tất cả bước dưới **thành công**. Không được báo xong task nếu còn lỗi trên UI hoặc build fail.

### Checklist tối thiểu

1. **Build TypeScript**
   ```bash
   cd CCB_WEB
   npm run build
   ```
   Phải exit code 0, không lỗi `tsc` / Vite.

2. **Backend API đang chạy**
   - Mặc định frontend gọi `http://localhost:5062` (`VITE_API_URL` trong `.env` nếu có).
   - Chạy API trước khi test UI:
     ```bash
     cd CCB_API
     dotnet run --urls "http://localhost:5062"
     ```
   - Mở Swagger hoặc ping endpoint liên quan để xác nhận API sống.

3. **Kiểm thử tay trên trình duyệt** (luồng bị ảnh hưởng bởi thay đổi)
   - Đăng nhập admin: `http://localhost:5173/login` — `admin@ccb.vn` / `123456`
   - Mở page đã sửa (ví dụ `/admin/users`), bấm **Làm mới**
   - Bảng có dữ liệu thật từ API; **không** hiện `Network Error` hoặc danh sách trống chỉ vì API chưa chạy
   - Thử thao tác CRUD/dialog/filter/pagination nếu có thay đổi ở đó
   - Console trình duyệt không có lỗi chưa xử lý

4. **Thay đổi gọi API mới**
   - Xác nhận endpoint tồn tại và trả về đúng contract (Swagger, `CCB_API/tests/api`, hoặc request có token).
   - Không merge UI gọi endpoint chưa deploy / chưa build backend.

### Khi gặp lỗi mạng

- `Network Error` / không kết nối API → **không phải lỗi logic frontend** nếu backend chưa chạy hoặc sai `VITE_API_URL`.
- UI phải hiển thị message rõ (ví dụ `common.api_unreachable`), không chỉ text axios thô.
- Agent / dev phải **khởi động API và test lại** trước khi kết luận bug frontend.

## 13. Rule ưu tiên

Nếu có xung đột giữa đẹp code và an toàn hành vi, ưu tiên:

1. Giữ đúng behavior.
2. Giữ type an toàn.
3. Giữ UI nhất quán.
4. Sau đó mới tối ưu refactor.

## 14. Layout admin, profile và phân quyền route

- Mọi user đã đăng nhập dùng **một shell** `AdminLayout` (`AppShellLayout`: sidebar + header + footer).
- **Profile:** route `/admin/profile`, code tại `features/profile/ProfilePage.tsx` — **không** layout riêng ngoài admin.
- Menu sidebar: chỉ **admin** thấy `ADMIN_NAV_ITEMS` (`getAdminNavItems`) — **không** đặt Hồ sơ cá nhân trên sidebar.
- Dropdown user (header): **Hồ sơ cá nhân** → `/admin/profile` và **Đăng xuất**; sau upload avatar gọi `updateStoredUser({ avatarUrl })` để header đổi ảnh ngay.
- Route CRUD bọc `RequireAdmin`; `veteran` / `user` vào `/admin/*` không admin thì redirect `/admin/profile`.
- Đăng nhập: admin → `/admin/users`; veteran/user → `/admin/profile`. Alias `/profile` → redirect `/admin/profile`.
- Profile form: `FormField` + validate client (§9.1) — họ tên, **email** (`PUT /api/auth/me`), avatar; **không** ngôn ngữ/giao diện trên profile (dùng switcher header). Veteran role thêm block CCB (`PUT /api/veterans/{id}`, `GET /api/veterans/me`).

## 15. Ghi chú cho dự án này

- **Cấu trúc thư mục:** `CCB_system/folder_structure.md` — đọc trước khi tạo file mới.
- Backend: `CCB_API/doc/RULES_BACKEND.md` (+ `error_message_key_guide.md` khi cần).
- Frontend đọc `messageKey` từ API → `src/i18n/vi.json`, `en.json`.
- Admin UI: table + toolbar + dialog + icon actions; kit tại `features/admin/_shared/crud/`.
- Theme colors: §7.1 — `src/theme/colors.json`.
- shadcn alias: `@/ui` (xem `components.json`).
- Spinner nút submit: §7.2 — `src/ui/spinner.tsx`.
- Profile + routing: §14.

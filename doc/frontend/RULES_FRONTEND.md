# RULES_FRONTEND

Bộ rule cho frontend React (TypeScript, CRUD, toast, theme, test). **Không thay thế** tài liệu cấu trúc thư mục.

## 0. Đọc file nào trước (bắt buộc cho AI)

User thường đính kèm rule này cùng `doc/backend/RULES_BACKEND.md`. **Vẫn phải đọc thêm:**

| Thứ tự | File | Nội dung |
|--------|------|----------|
| **1** | [`CCB_system/folder_structure.md`](../../folder_structure.md) | Đặt file ở đâu: `features/<role>/<feature>/`, `_shared`, `ui/`, `core/api/` — **không** dùng `src/pages/`, `src/hooks/`, `src/services/` gốc |
| **2** | File này (`RULES_FRONTEND.md`) | Cách viết code: type, CRUD, toast, theme, test |
| 3 | `doc/backend/RULES_BACKEND.md` | Contract API khi làm service/types |
| 4 | `CCB_WEB/.agents/skills/` | Skill UI/design — **đọc SKILL.md liên quan** trước khi làm giao diện (§17) |

Mọi path trong doc này dùng **cấu trúc đã migrate** (ví dụ `@/features/admin/_shared/crud`, không `@/components/shared/admin-crud`).

Nội dung áp dụng cho TSX, hooks, component structure, styling, và UI library theo hướng dễ mở rộng.

## 1. Mục tiêu

- Giữ code frontend nhất quán, dễ đọc, dễ bảo trì.
- Ưu tiên typed safety trong TypeScript.
- Tách rõ UI, state, data fetching, và business logic.
- Viết component nhỏ, reusable, có thể ghép lại thành page hoàn chỉnh.
- **Code gọn, clean, dễ tái sử dụng** — ưu tiên pattern như `UsersPage` (§4.1, §9.2), không copy-paste dài.
- **Ưu tiên tốc độ tải và tài nguyên trình duyệt** — không leak bộ nhớ, không chiếm CPU/RAM/DOM vô ích làm chậm web (§5.4).
- UI phải responsive, sạch, và phù hợp với hệ thống admin/dashboard.

## 2. Khi sử dụng

Dùng tài liệu này khi:

- tạo mới component, page, hook, service, hoặc util
- refactor frontend code
- review chất lượng code frontend
- tạo CRUD page, table, form, dialog, pagination, filter
- chuẩn hóa style cho React + TypeScript + SCSS/Tailwind/shadcn
- làm landing page, user home, portfolio, hoặc redesign giao diện lớn — **Use `design-taste-frontend` skill** (§17)

## 3. Quy tắc TypeScript (bắt buộc)

Dự án bật `strict`, `noUnusedLocals`, `noUnusedParameters` (`tsconfig.app.json`). Code mới **phải** pass build không warning.

### 3.1 Cấm tuyệt đối

- **`any`** — kể cả `as any`, generic mặc định `any`, hoặc bỏ qua type API response.
- **`@ts-ignore`** — không dùng.
- **Non-null assertion `!`** — trừ khi vừa narrow bằng guard/`if` ngay trước đó (ví dụ sau `if (!user) return`).
- **`.then()` / `.catch()` chain** — dùng `async/await` + `try/catch`.
- **Import / biến / tham số không dùng** — xóa; tham số bắt buộc nhưng không dùng → prefix `_` (ví dụ `_event`).
- **Hard-code secret** — dùng biến môi trường (`VITE_*`), không nhét token/key vào source.

### 3.2 `null`, `undefined`, `unknown` — dùng có quy ước, không rải rác

CCB_System cấm hoàn toàn; React + contract API CCB **cho phép có điều kiện**. Mục tiêu: type rõ, ít chỗ phải đoán `null`/`undefined`.

| Tình huống | Làm đúng | Tránh |
|------------|----------|--------|
| Field optional trong type/props | `description?: string` | `description: string \| undefined` hoặc gán `undefined` thủ công |
| Field nullable từ backend DTO | Khớp đúng DTO (`string \| null`) — xử lý tại service/map, không ép `!` | Tự thêm `\| null` khi API không nullable |
| State “chưa có dữ liệu” | Union rõ: `'idle' \| 'loading' \| 'error' \| Data` hoặc tách `data` + `isLoading` | `useState<T \| null>(null)` khi có thể dùng union/flag |
| Filter “Tất cả” (sidebar chip) | Sentinel có document: `{ id: null, label: 'all' }` + type `string \| null` | Trộn `''`, `undefined`, `null` cho cùng một ý nghĩa |
| JSX khi không render | `{condition && <Block />}` hoặc tách component con | Chuỗi dài `) : null}` lặp lại — tách `EmptySlot` / early return |
| Prop optional không truyền | **Bỏ prop** | `prop={undefined}` |
| Giá trị mặc định | `value ?? fallback` hoặc default param | `value \|\| fallback` (nuốt `0`, `''`) |
| Kiểm tra tồn tại | `item?.field`, `if (x == null) return` | Truthy lỏng `if (!x)` khi `0`/`''` hợp lệ |
| `catch (err)` | `catch (err: unknown)` + narrow (`instanceof Error`, type guard) | `catch (err: any)` hoặc dùng `err.message` không check |

**Quy tắc ngắn:** mirror nullable **đúng contract backend**; còn lại ưu tiên optional (`?`), union, default — **một ý nghĩa “trống” = một biểu diễn**, không trộn `null`/`undefined`/`''` tùy file.

### 3.3 Khai báo type và style

- Dùng `const` mặc định; chỉ `let` khi gán lại; không `var`.
- Khai báo type rõ cho props, state, API response, DTO, return type hàm public/export.
- Export contract public → **`interface`**; union / mapped / utility → **`type`**.
- Không ghi `: void` trên hàm — TypeScript suy ra mặc định.
- Tên function mô tả hành động: `fetchUsers`, `openEditDialog` — không `fetchFromApi`, `handleStuff`.
- Không logic phức tạp trong JSX — tách helper/hook/component con.
- Không file/function quá lớn nếu có thể tách.
- Tránh duplicate code — gom vào hook/service/`_shared` (§4.1).

### 3.4 i18n — không inline text UI

- Mọi chuỗi hiển thị user-facing qua `t('...')` — không hard-code tiếng Việt/Anh trong JSX/toast/label.
- Lỗi API: `messageKey` → key trong `src/i18n/vi.json`, `en.json` (§5.2, §9.1).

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
- **Chuyển view dạng tab ngang (2+ lựa chọn, một view active):** dùng `SegmentToggle` từ `@/shared/ui` — **cấm** copy markup `inline-flex rounded-md border p-0.5` + cặp `Button default/ghost`. Header page user/veteran: `PageViewHeader` + `actions={<SegmentToggle … />}`. **Không** tạo `ViewModeToggle` hay component toggle riêng trừ khi UX khác hẳn (dropdown filter, menu theme, chip sidebar, metric dọc có icon).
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

### Dò trước — tái sử dụng có sẵn (cross-role)

**Trước khi** tạo component, hook, layout, service UI hoặc pattern mới — **dò** trong repo xem đã có chưa. **Nếu có → import và dùng lại**, kể cả file nằm dưới role/feature khác (`admin`, `user`, `public`).

| Thứ tự dò | Nơi tìm | Ví dụ |
|-----------|---------|--------|
| 1 | `@/ui` | `Button`, `Dialog`, `Spinner` |
| 2 | `src/shared/` | `auth/RequireAuth`, `auth/ForbiddenPage`, `auth/authRouting`, `profile/ProfilePage` (§14) |
| 3 | `features/<role>/_shared/` | `admin/_shared/crud`, `user/_shared/shell` |
| 4 | Feature đã làm cùng pattern | `TagsPage`, `UserHomePage` |

**Quy tắc:**

- **Không** duplicate chỉ vì path nằm trong `features/admin/` hay `features/user/` — import cross-role được phép và **nên** làm.
- **Không** copy-paste block JSX/hook từ page khác nếu đã có lớp `_shared` hoặc `@/ui` tương đương.
- Chỉ viết bản riêng trong feature khi hành vi **thật sự khác**; sau đó cân nhắc **nâng** lên `_shared` hoặc `src/shared/` cho lần sau.

**Ví dụ import cross-role (đúng):**

```ts
import { FormField } from "@/features/admin/_shared/crud"; // profile, user form
import { RequireAuth } from "@/shared/auth/RequireAuth";     // mọi layout
import { Spinner } from "@/ui/spinner";                        // mọi nút submit
```

**Sai:** tạo `features/user/_shared/FormField.tsx` trùng admin; tạo dialog CRUD mới trong user khi `AdminCrudDialogs` đã đủ (hoặc mở rộng kit admin thay vì fork).

### Mẫu tham chiếu

| Lớp | File |
|-----|------|
| Page CRUD gọn | `features/admin/tags/TagsPage.tsx` |
| CRUD hook | `features/admin/_shared/crud/useAdminCrudForm.ts` |
| Dialog bundle | `features/admin/_shared/crud/AdminCrudDialogs.tsx` |
| Cột actions | `features/admin/_shared/crud/adminActionsColumn.tsx` |
| Layout list | `features/admin/_shared/crud/AdminListPageShell.tsx` |
| Toolbar filter | `features/admin/_shared/crud/TableToolbar.tsx` |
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

## 5.4 Hiệu năng, bộ nhớ và tốc độ tải (bắt buộc)

Mọi code frontend **phải** ưu tiên web **tải nhanh**, **chạy mượt**, **không leak** và **không chiếm dung lượng/tài nguyên** không cần thiết. Hiệu ứng đẹp **không** được làm chậm trải nghiệm — nếu xung đột, giảm hiệu ứng trước (xem **§13**).

### Nguyên tắc

| Ưu tiên | Làm đúng | Tránh |
|---------|----------|--------|
| **Tải trang** | Route/page nặng → `React.lazy` + `Suspense`; chỉ import thư viện khi cần | Import cả `gsap`, map, chart… vào bundle gốc khi chỉ 1 page dùng |
| **Dữ liệu** | Phân trang / filter phía API; fetch đúng phạm vi màn hình | Tải full list lớn rồi filter client; giữ mảng khổng lồ trong state |
| **Ảnh / media** | `loading="lazy"`, kích thước phù hợp, `resolveMediaUrl`; WebP/ nén khi có pipeline | Ảnh hero full-res không cần thiết; nhiều layer PNG nặng |
| **Render** | List dài → pagination hoặc virtualize khi thật sự cần | Re-render cả cây vì state chung; object/array mới mỗi render không cần |
| **Memo** | `useMemo` / `useCallback` / `memo` khi đo được re-render tốn (table, chart) | Bọc memo mọi component — overhead không đáng |

### Bộ nhớ và cleanup (chống memory leak)

Mọi side effect **phải** dọn khi unmount hoặc khi dependency đổi:

| Nguồn | Bắt buộc |
|--------|----------|
| `useEffect` | `return () => { … }` — hủy listener, interval, timeout, `AbortController` |
| Fetch / axios | `AbortController` hoặc flag `cancelled` — không `setState` sau unmount |
| **GSAP / ScrollTrigger** | `useGSAP(..., { scope })` từ `@/shared/motion/gsap`; `ScrollTrigger` dùng `once: true` khi animation một lần; `kill()` / revert context khi rời page |
| **Lenis / smooth scroll** | Khởi tạo ở shell (`UserShellLayout`) — **một** instance; destroy khi unmount shell |
| `requestAnimationFrame` / `gsap.ticker` | Lưu id/handler; `cancelAnimationFrame` / `gsap.ticker.remove` trong cleanup |
| `ResizeObserver` / `IntersectionObserver` | `disconnect()` trong cleanup |
| Event `window` / `document` | `removeEventListener` đối xứng với `addEventListener` |
| Subscription (WebSocket, store) | Unsubscribe trong cleanup |

**Sai:** interval chạy mãi sau khi đóng dialog; ScrollTrigger pin/refresh chồng mỗi lần vào page; vòng `requestAnimationFrame` không hủy; timeline GSAP play sau unmount.

### Animation / motion — nhẹ mà đủ

- **`prefers-reduced-motion`:** tắt hoặc rút gọn animation (§7.2, cinematic pages) — không chỉ CSS mà cả SVG `<animate>`, ticker, particle.
- **Ưu tiên CSS transform/opacity** (`will-change` có chừng mực) hơn filter SVG nặng (`feTurbulence`, `feDisplacementMap`) — tối đa một vùng nhỏ (badge, icon), không phủ full viewport.
- **Particle / canvas / grain:** giới hạn số lượng; dừng khi off-screen (`IntersectionObserver`) hoặc khi section không active.
- **Không** stack nhiều `ScrollTrigger` pin trên cùng luồng scroll nếu không cần — ưu tiên reveal một lần (`once: true`).
- Auto-scroll / marquee: dùng `gsap.ticker` **một** handler; pause khi hover/`prefers-reduced-motion`; cleanup khi unmount (`TimelineAutoScrollList`).

### Bundle và build

- Sau thay đổi lớn: `npm run build` — chú ý chunk > 500 kB (Vite warning); cân nhắc split theo route/feature.
- Không thêm UI library mới (§8) nếu `@/ui` đủ — mỗi dependency = bytes + parse cost.
- Không commit `dist/`, `node_modules/` — artifact build không vào repo.

### Checklist nhanh (trước khi merge UI/motion)

1. Vào page → rời page → vào lại: **không** tăng listener/timer; Performance/Memory ổn định (DevTools).
2. Console: **không** warning leak, không lỗi ScrollTrigger/Lenis lặp.
3. Tab idle sau animation: **không** RAF/ticker chạy ngầm không cần thiết.
4. Mạng chậm: shell + nội dung chính vẫn usable; skeleton/loading rõ (§9.2).
5. Landing/cinematic: đẹp nhưng **một** timeline scroll chính — không “full studio” trên mọi section.

**Tham chiếu:** `shared/motion/gsap.ts`, `UserShellLayout.tsx`, `LiberationBand.tsx` (`once: true`), `TimelineAutoScrollList.tsx`, `HeroParticles.tsx`.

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
| **Thương hiệu CCB** (landing, user) | `text-brand-gold`, `bg-brand-cream`, `text-brand-red-dark`, … — xem [`brand_palette.md`](brand_palette.md) |

```tsx
<Button className="bg-primary text-primary-foreground">Lưu</Button>
<p className="text-destructive">Lỗi field</p>
<h1 className="text-brand-red-dark">Tiêu đề landing</h1>
```

### Thêm token màu mới

1. Thêm key trong `colors.json` (cả `light` và `dark`).
2. Thêm trong `src/styles/index.css` → `@theme inline`:
   ```css
   --color-ten-token: var(--ten-token);
   ```
3. Dùng `bg-ten-token` / `text-ten-token` trong component.

Token **`brand*`** (cream, red, gold, …): bảng đầy đủ + quy trình thêm màu → [`brand_palette.md`](brand_palette.md).

### CSS cinematic — `story.css`, `userHome.css` (opacity / `rgba`)

Khu user cinematic (`features/user/story/story.css`, `features/user/home/userHome.css`) dùng palette riêng (`--story-*` từ `colors.json`, alias `--stp-*` / `--s-*` trên scope feature).

| Lớp | Quy tắc |
|-----|---------|
| **TSX / SVG** | `var(--story-*)` + `fillOpacity` / `strokeOpacity` — **không** `#hex`, **không** `rgba(...)` inline |
| **CSS — gán biến** | Mọi `rgba(...)` **gom một lần** ở block token root (vd. `.stp { --stp-ink-muted: … }`, `.uc-section--painting { --s-ink-soft: … }`). Phần còn lại của file chỉ dùng `var(--stp-*)` / `var(--s-*)` |
| **`color-mix()`** | Dùng **ít** — chỉ chỗ không gom được biến (vd. separator một dòng). **Ưu tiên** biến `rgba` đã gán ở token block |
| **Cấm** | Lặp `rgba(201, 147, 58, 0.18)` / `rgba(240, 232, 216, 0.5)` rải trong gradient, shadow, border — thêm `--stp-line`, `--stp-ink-muted`, … rồi reference |

**Mẫu:**

```css
/* story.css — token block .stp */
.stp {
  --stp-gold: var(--story-gold);
  --stp-ink-muted: rgba(240, 232, 216, 0.5); /* gán 1 lần */
  --stp-line: rgba(201, 147, 58, 0.18);
}
.stp__chapter-eyebrow {
  color: var(--stp-ink-muted); /* không rgba literal ở đây */
}
```

```css
/* userHome.css — token block section */
.uc-section--painting {
  --s-ink-soft: rgba(248, 240, 228, 0.9);
  --s-line-gold: rgba(224, 181, 106, 0.4);
}
```

**Exception:** canvas động (`HeroParticles.tsx`) — `getThemePalette()` / particle state; không áp rule CSS trên.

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

## 8. Quy tắc UI library — tận dụng `@/ui` (`CCB_WEB/src/ui`)

Mọi primitive UI dùng chung nằm tại **`CCB_WEB/src/ui/`**, import qua alias **`@/ui/...`** (cấu hình `components.json`).

### Nguyên tắc

- **Luôn dùng lại `@/ui` trước** — button, input, dialog, table, select, badge, tooltip, …; **không** tự viết HTML/CSS tương đương trong `features/`.
- **Không** copy component từ `src/ui` vào feature rồi chỉnh — import trực tiếp; custom bằng `className` / composition.
- Thiếu component shadcn → thêm vào `src/ui` bằng CLI shadcn (`npx shadcn@latest add …`), **không** tạo bản duplicate trong feature.
- Spinner submit: **§7.2** — `@/ui/spinner`; toast host: `@/ui/sonner`.
- Không thêm UI library khác (MUI, Ant, PrimeNG…) trên cùng màn hình nếu `@/ui` đã đủ.
- Action trong table: icon + `@/ui/tooltip` hoặc `aria-label`.
- Delete / hành động nguy hiểm: `@/ui/alert-dialog` hoặc `@/ui/dialog` confirm.

### Component có sẵn (tham khảo)

| Import | File | Dùng cho |
|--------|------|----------|
| `@/ui/button` | `button.tsx` | Nút, submit, icon inline |
| `@/ui/input`, `@/ui/textarea`, `@/ui/label` | form field cơ bản | |
| `@/ui/select` | dropdown chọn | |
| `@/ui/dialog`, `@/ui/alert-dialog` | modal, xác nhận xóa | |
| `@/ui/sheet` | drawer mobile | |
| `@/ui/table` | bảng admin | |
| `@/ui/card`, `@/ui/badge`, `@/ui/separator` | layout, tag, chia block | |
| `@/ui/dropdown-menu` | menu header, actions | |
| `@/ui/tooltip` | gợi ý icon | |
| `@/ui/skeleton` | loading placeholder | |
| `@/ui/spinner` | loading trong nút (§7.2) | |
| `@/ui/sonner` | toast host (`AppToaster`) | |

```tsx
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/ui/dialog";
```

CRUD admin: kết hợp `@/ui` với kit feature `@/features/admin/_shared/crud` — shell/dialog dùng sẵn `@/ui`, page **không** tự dựng lại bộ dialog/table từ đầu.

**Dialog dài (form nhiều field):** `CreateEditDialog` đã giới hạn `max-h-[90vh]` — header/footer cố định, **body form có scrollbar**. Dialog custom: `flex max-h-[90vh] flex-col overflow-hidden` + vùng nội dung `overflow-y-auto` (tham chiếu `ServiceHistoryDialog`).

### 8.1 Kích thước icon (Lucide) — chuẩn dự án

Lucide mặc định **24px** nếu không ghi class — **quá lớn** cho admin/dashboard. Dự án dùng bậc **nhỏ, gọn**; **không** cần `size-5` / `size-6` trừ hero marketing (landing/user).

| Ngữ cảnh | Cách làm | Kích thước |
|----------|----------|------------|
| Icon **trong** `@/ui/button` (Tạo, Refresh, Lưu…) | Không ghi `size-*` trên SVG — `button.tsx` tự `[&_svg:not([class*='size-'])]:size-4`; icon + chữ: `data-icon="inline-start"` | **16px** (`size-4`) |
| Nút toolbar `size="sm"` (Refresh CRUD, dashboard) | Cùng quy tắc Button; ưu tiên `size="sm"` | **16px** |
| `Spinner` trong nút submit | `@/ui/spinner` — mặc định `size-4` | **16px** |
| Cột action bảng (`TableRowActions`, `size="icon-sm"`) | Icon trong `Button` → kế thừa **16px** | **16px** |
| Ô search / filter (icon prefix) | `className="size-3.5"` trên Lucide | **14px** |
| Card header / block accent (MapPin, v.v.) | `size-4`; wrapper `p-1.5` (không `p-2`) | **16px** |
| Meta inline (ngày, địa điểm, list chi tiết) | `size-3` | **12px** |
| Sidebar metric / chip nhỏ | `size-3.5` | **14px** |

**Quy tắc ngắn:**

- **Đủ dùng:** `size-4` (button, accent), `size-3.5` (search, chip), `size-3` (meta dòng phụ).
- **Tránh:** `size-5`, `size-6`+ trong admin CRUD, dashboard, dialog — trừ empty state / marketing.
- Icon **ngoài** `Button` → **bắt buộc** ghi `size-3` / `size-3.5` / `size-4` — không để Lucide default 24px.
- Refresh: `RefreshCwIcon` + `t("common.refresh")`; đang load → `Spinner` thay icon (dashboard, `TableToolbar`).

**Mẫu:**

```tsx
<Button size="sm" variant="outline" aria-label={t("common.refresh")}>
  {loading ? <Spinner data-icon="inline-start" /> : <RefreshCwIcon data-icon="inline-start" />}
  {t("common.refresh")}
</Button>

<SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
<MapPin className="size-4" />
<Calendar className="size-3 shrink-0" />
```

**Tham chiếu:** `src/ui/button.tsx`, `src/ui/spinner.tsx`, `features/admin/dashboard/**`, `features/admin/_shared/crud/TableToolbar.tsx`.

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
- **Dialog/modal dài:** header + footer cố định, **phần form scroll** (`max-h-[90vh]`, `overflow-y-auto` trên body) — mặc định trong `CreateEditDialog`; dialog tùy biến làm tương tự (`ServiceHistoryDialog`).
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

## 9.3 Filter toolbar (`TableToolbar` / `AdminListPageShell`)

**Trước khi** truyền `filterOptions` hoặc `roleFilterOptions` — **đọc** `features/admin/_shared/crud/TableToolbar.tsx`. Toolbar **đã tự render** option `"all"` (`t("common.all")`) làm mục đầu tiên.

### Quy tắc bắt buộc

| Việc | Đúng | Sai |
|------|------|-----|
| `filterOptions` từ page | Chỉ các giá trị **ngoài** `"all"` | `{ value: "all", label: t("common.all") }` trong mảng |
| Constant filter (entity, status…) | Không gồm `"all"` trong array dùng cho `filterOptions` | `["all", "user", "veteran"]` rồi map sang options |
| Giá trị mặc định list | `useAdminList` / hook bọc — `statusFilter: "all"` | Đổi default thành giá trị khác khi chưa cần |
| Filter thứ hai (`roleFilterOptions`) | Cùng quy tắc — **không** thêm `"all"` | Duplicate `"all"` ở cả hai dropdown |

**Hậu quả nếu sai:** dropdown có **2 option cùng `value="all"`** → label ghép **"Tất cảTất cả"**, checkmark kép (Radix Select).

### Mẫu đúng

```tsx
// UsersPage — chỉ status cụ thể; "Tất cả" do TableToolbar lo
filterOptions={[
  { value: "active", label: t("users.status.active") },
  { value: "inactive", label: t("users.status.inactive") },
]}

// Media / audit — entity types; không có "all" trong constant
filterOptions={MEDIA_ENTITY_FILTER_VALUES.map((value) => ({
  value,
  label: adminEntityLabel(t, value),
}))}
```

**Tham chiếu:** `UsersPage`, `ArticlesPage` (status filter); **sai từng gặp:** Media, Audit logs, Connections (đã sửa).

### Checklist khi thêm filter mới

1. Đọc `TableToolbar` — có prepend `"all"` không?
2. `filterOptions` **không** chứa `value: "all"`.
3. Test tay: mở dropdown → đúng **một** dòng "Tất cả", label trigger không bị lặp chữ.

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

- không có `any`, `as any`, `@ts-ignore`, `!` không cần thiết (§3.1)
- `null`/`undefined` có quy ước rõ, không trộn sentinel (§3.2)
- type đã rõ chưa
- model/service có khớp backend không (DTO, field, status, paging)
- component có bị quá lớn không
- JSX có quá rối không
- logic fetch/state có bị lặp không
- style có responsive không
- có hard-code màu/text không
- có mock data hoặc data giả trong luồng frontend không
- action icon đã có tooltip hoặc aria-label chưa
- icon Lucide đúng bậc **§8.1** (không để default 24px; admin không `size-5`+)
- form/dialog/table có tái sử dụng được không
- đã **dò** và import lại code có sẵn (§4.1 cross-role) thay vì duplicate trong feature mới
- notifications đúng **§14.1** (cross-role, không sidebar, không route admin-only)
- thiếu quyền admin → **`/forbidden`**, không lẫn với profile (§14)
- đã dùng `@/ui` (`src/ui`) thay vì tự viết primitive UI trong feature (§8)
- UI mới đã **Use `design-taste-frontend` skill** (landing/redesign) hoặc skill phù hợp khác trong 'C:\Users\nguye\.agents\skills' sau đó mới tới`CCB_WEB/.agents/skills/` nếu không phải CRUD admin thuần (§17)
- lỗi validation có nằm dưới input (`FormField`) đúng §9.1 không
- lỗi/thành công chung có dùng `appToast` thay vì banner trang không
- nút submit (login, lưu dialog) có `Spinner` cạnh nhãn đúng §7.2, không `Loader2` inline
- page CRUD có dùng `AdminListPageShell` + hook list chung, không copy nguyên khối layout từ Users
- filter list: `filterOptions` **không** duplicate `"all"` — xem **§9.3** (`TableToolbar` đã có sẵn)
- file page có gọn không (~service + hook + shell + form), tránh trùng code không cần thiết
- hiệu năng: cleanup effect/listener/ticker/ScrollTrigger; không leak; không tải dữ liệu/media thừa (§5.4)
- motion/UI nặng: có `prefers-reduced-motion`; không filter SVG/RAF/particle full-page không cần thiết (§5.4)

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
   - Filter dropdown: **một** option "Tất cả", label trigger không lặp (§9.3)
   - Console trình duyệt không có lỗi chưa xử lý
   - UI/motion: vào–rời page 2–3 lần — không tích listener/timer; tab idle không ngốn CPU (§5.4)

4. **Thay đổi gọi API mới**
   - Xác nhận endpoint tồn tại và trả về đúng contract (Swagger, `CCB_API/tests/api`, hoặc request có token).
   - Không merge UI gọi endpoint chưa deploy / chưa build backend.

### Khi gặp lỗi mạng

- `Network Error` / không kết nối API → **không phải lỗi logic frontend** nếu backend chưa chạy hoặc sai `VITE_API_URL`.
- UI phải hiển thị message rõ (ví dụ `common.api_unreachable`), không chỉ text axios thô.
- Agent / dev phải **khởi động API và test lại** trước khi kết luận bug frontend.

## 13. Rule ưu tiên

Nếu có xung đột, ưu tiên:

1. Giữ đúng behavior.
2. Giữ type an toàn.
3. **Tốc độ tải, bộ nhớ, không leak** — web không được chậm vì code mới (§5.4).
4. Giữ UI nhất quán.
5. Sau đó mới tối ưu refactor / polish visual.

## 14. Layout admin, profile, forbidden và phân quyền route

- Mọi user đã đăng nhập dùng **một shell** `AdminLayout` (`AppShellLayout`: sidebar + header + footer) cho khu `/admin/*`; khu `/user/*` dùng `UserLayout`.
- **Profile:** route `/admin/profile`, code tại `shared/profile/ProfilePage.tsx` — **chỉ** sửa hồ sơ cá nhân; **không** dùng làm trang thiếu quyền.
- **Forbidden:** route `/forbidden`, `shared/auth/ForbiddenPage.tsx` — user **đã login** nhưng **không đủ role** (vd. veteran vào CRUD admin). CSS tạm `forbidden.css` (custom sau).
- Menu sidebar admin: chỉ **admin** thấy `ADMIN_NAV_ITEMS` (`getAdminNavItems`); mục đầu **Dashboard**.
- **Trang mặc định admin:** `/admin` → `AdminHomeRedirect` → `/admin/dashboard`; non-admin vào `/admin` → `/forbidden`.
- Dropdown user (header): **Hồ sơ cá nhân** → `/admin/profile` và **Đăng xuất**.
- Route CRUD bọc `<RequireAuth roles={["admin"]} />`; thiếu quyền → **`/forbidden`** (không redirect profile).
- **Routing helper:** `shared/auth/authRouting.ts` — `getDefaultHomePath`, `resolvePostLoginPath`, `canAccessPath`, `FORBIDDEN_PATH`.
- **Đăng nhập:** admin → `/admin/dashboard`; veteran/user → `/user/explore`; tôn trọng `state.from` nếu `canAccessPath` cho phép.
- Profile form: `FormField` + validate client (§9.1); veteran role thêm block CCB.

### 14.0 Shell scroll (sidebar cố định)

Admin (`AppShellLayout`) và user (`UserShellLayout`) **cùng pattern**:

| Vùng | Scroll |
|------|--------|
| **Root shell** | `h-svh overflow-hidden` — **không** scroll cả trang |
| **Sidebar desktop** | `h-svh`, header sidebar `shrink-0`, nav/body `flex-1 overflow-y-auto` |
| **Cột phải** | Header + footer `shrink-0`; **`main` `overflow-y-auto`** — chỉ nội dung page scroll |
| **Mobile** | Sidebar ẩn (`md:`); menu drawer — không áp dụng fixed sidebar |

**Code:** `AppShellLayout.tsx`, `AppSidebar.tsx`, `UserShellLayout.tsx`, `userSidebar.css` (`.user-sidebar__body`).

**Sai:** `min-h-svh` trên root khiến sidebar + main scroll chung; sidebar không `overflow-y-auto` khi nav dài; thiếu `min-h-0` trên flex child (scroll không hoạt động).

### 14.0.1 Tận dụng layout nội dung (user / veteran page)

Trong `main` của shell, **không** bọc page bằng `max-w-*` hẹp tùy tiện nếu khiến hai bên trống lớn trên desktop — trừ khi nội dung đọc dài (form đơn, prose) cần giới hạn độ rộng dòng.

| Quy tắc | Làm đúng | Tránh |
|---------|----------|--------|
| **Chiều ngang** | Root page `w-full`; list/card dùng **grid responsive** (`sm:grid-cols-2`, `xl:grid-cols-3`…) để lấp đầy vùng `main` | Một cột hẹp giữa màn hình rộng; hai block cùng chức năng xếp dọc khi còn chỗ ngang |
| **Header page** | Hàng đầu: **tiêu đề + mô tả** (trái) và **action/toggle** (phải, `justify-between`) | Nút chuyển view nằm xa tiêu đề hoặc lặp tiêu đề ở block con |
| **Toggle view** | Dùng `shared/ui/SegmentToggle.tsx` (pattern admin `UsersPage`); một slot nội dung; `description` có thể đổi theo tab | Nút outline đơn lẻ; copy markup toggle inline; hiển thị đồng thời hai view |
| **Avatar CCB** | Dùng `shared/veteran/VeteranAvatar.tsx` + `resolveMediaUrl`; API connection trả `veteran*AvatarUrl` | Chỉ hiện tên text trong list kết nối |
| **List trong card dashboard** | Bọc `<ul>` / nội dung dài bằng `CardListScroll` (`@/shared/ui`): `max-h-72` + `overflow-y-auto`; card `flex flex-col`, header `shrink-0`, `CardContent` `min-h-0` | Để list kéo dài card/page khi nhiều bản ghi |
| **Empty state (list/card trống)** | Dùng `CardEmptyState` — `flex` căn giữa ngang + dọc, `text-center`; slot full-width/tab: `bordered` (mặc định) + `min-h-40`; trong card có khung sẵn: `bordered={false}` + `min-h-28` | Chữ empty căn trái trong khung rộng; copy `border-dashed` inline |
| **Mẫu tham chiếu** | `@/shared/ui` (`SegmentToggle`, `PageViewHeader`, `CardListScroll`, `CardEmptyState`), `VeteranDashboard.tsx`, `UserConnectionsPage.tsx`, `ConnectionSuggestionsPanel.tsx` | — |

**Sai:** `max-w-3xl` / `max-w-4xl` trên toàn page list khi shell rộng; gợi ý kết nối là section riêng bên dưới thay vì toggle; card một cột khi `≥sm` vẫn còn nhiều khoảng trống; list dashboard không giới hạn chiều cao; empty state không căn giữa.

### 14.1 Notifications (cross-role — không phải admin)

Thông báo in-app **dùng chung mọi role** đã đăng nhập. **Nguồn chuẩn duy nhất** cho quy tắc UI/routing — không ghi lại ở doc backlog tạm.

| | Quy tắc |
|---|--------|
| **API** | `GET /api/notifications`, `PUT /api/notifications/{id}/read` — data theo `user_id` session |
| **Phạm vi** | Admin, veteran, user — **không** phải tính năng admin |
| **Sidebar** | **Cấm** mục Notifications trong `ADMIN_NAV_ITEMS`, `userNav`, hay sidebar role nào |
| **Vào trang** | Chuông header → dropdown → **View all** (footer căn giữa) |
| **Route** | **`/notifications`** — một route duy nhất; shell theo role (`CrossRoleShellLayout`) |
| **Guard route** | Trong `<RequireAuth />`, **ngoài** block admin-only |
| **Shell** | `NotificationDropdown` trên `AppHeader` (admin) **và** `UserHeader` (user/veteran) |
| **View all** | Luôn link tới `/notifications` |
| **Quay lại** | Theo role: admin → dashboard; user/veteran → `/user/explore` |

**Code (§4.1 — import cross-role, không duplicate theo role):**

| File / folder | Vai trò |
|---------------|---------|
| `shared/notifications/` | Hook, service, types, `NotificationsPage`, `NotificationDropdown` |
| `shared/layout/CrossRoleShellLayout.tsx` | Chọn admin vs user shell cho `/notifications` |
| `shared/auth/authRouting.ts` | `NOTIFICATIONS_PATH`, `canAccessPath` |
| `src/i18n/*.json` | Namespace `notifications.*` |

**Sai:** coi notifications là admin-only; thêm sidebar; route chỉ trong block admin; tạo `features/user/notifications/` trùng logic; View all lệch trái.

**Tham chiếu:** `App.tsx` (route), `AppHeader.tsx`, `UserHeader.tsx`, `NotificationDropdown.tsx`.

## 15. Rule bất khả xâm phạm (AI / dev)

Áp dụng mọi task — không ngoại lệ trừ khi user yêu cầu rõ:

1. **Không sửa file ngoài phạm vi task** — không “dọn dẹp” refactor lan man.
2. **Không đổi public API** (export, route, endpoint contract) nếu chưa được duyệt.
3. **Không xóa test hiện có.**
4. **Không hard-code secret** — `.env` / cấu hình, không commit credential.
5. **Một task một lần** — không gom thay đổi không liên quan.
6. **Đọc file trước khi sửa** — không đoán nội dung file hay shape API.
7. **Backend chưa có API** — liệt kê contract cần thêm và hỏi/ chờ backend; không mock data production (§5.1).
8. **Nêu plan ngắn** trước khi code thay đổi lớn.
9. **Sửa backend khi làm frontend** — chỉ khi task yêu cầu; nếu cần đổi contract, nêu rõ và đồng bộ `RULES_BACKEND.md` + types/service frontend.
10. **UI mới / layout lớn** — **Use `design-taste-frontend` skill** (landing, user home, redesign); đọc `SKILL.md` liên quan trong `CCB_WEB/.agents/skills/` trước khi code (§17).

UI stack dự án: **shadcn/ui** tại `@/ui` (`CCB_WEB/src/ui`) — tận dụng component có sẵn; không thêm UI library khác nếu không cần (§8).

## 16. Ghi chú cho dự án này

- **Cấu trúc thư mục:** `CCB_system/folder_structure.md` — đọc trước khi tạo file mới.
- Backend: `doc/backend/RULES_BACKEND.md` (+ `error_message_key_guide.md` khi cần).
- Frontend đọc `messageKey` từ API → `src/i18n/vi.json`, `en.json`.
- Admin UI: table + toolbar + dialog + icon actions; kit tại `features/admin/_shared/crud/` — **user/public được import** nếu đủ dùng (§4.1).
- **Dò trước khi tạo mới:** `@/ui` → `src/shared/` → `features/*/_shared/` → page mẫu cùng pattern (§4.1).
- **UI dùng chung:** `@/ui` → `CCB_WEB/src/ui/` — tận dụng trước khi tạo component mới (§8).
- **Icon Lucide:** bậc `size-4` / `size-3.5` / `size-3` — §8.1; đủ cho admin/dashboard.
- Theme colors: §7.1 — `src/theme/colors.json`.
- shadcn alias: `@/ui` (xem `components.json`).
- Spinner nút submit: §7.2 — `src/ui/spinner.tsx`.
- Profile + routing: §14.
- Hiệu năng / memory / tốc độ tải: §5.4 — ưu tiên trước hiệu ứng nặng.
- **Agent skills:** `CCB_WEB/.agents/skills/` — catalog tại `skills-lock.json` (§17).

## 17. Agent skills UI (`CCB_WEB/.agents/`)

Skill bổ sung hướng dẫn **làm UI đẹp, có chủ đích** — AI **phải đọc** file `SKILL.md` liên quan **trước** khi code giao diện mới hoặc refactor layout lớn.

**Landing page, user home, portfolio, redesign giao diện:** Use `design-taste-frontend` skill — đọc `CCB_WEB/.agents/skills/design-taste-frontend/SKILL.md` trước khi code (không đoán nội dung).

### Vị trí file

| Path | Vai trò |
|------|---------|
| `CCB_WEB/.agents/skills/<tên>/SKILL.md` | Nội dung skill |
| `CCB_WEB/.agents/skills-lock.json` | **Một file duy nhất** — danh sách skill đã cài (không duplicate ở `doc/`) |

### Thứ tự ưu tiên khi skill mâu thuẫn RULES

1. **`RULES_FRONTEND.md`** (type, API, i18n, CRUD, test)
2. **Theme §7.1** — màu từ `colors.json` / token Tailwind; không hard-code hex trong feature
3. **`@/ui` §8** — component shadcn có sẵn; admin CRUD giữ Lucide + kit `_shared/crud`
4. **Skill aesthetic** — layout, spacing, typography, motion trong phạm vi trên

### Skill nào — khi nào đọc

| Skill | Đọc khi |
|-------|---------|
| **`shadcn`** | Thêm/sửa `@/ui`, form, dialog, table, CLI shadcn, `className`/composition |
| **`design-taste-frontend`** | **Ưu tiên** landing, user home, portfolio, redesign — anti-slop, brief inference, pre-flight check; vẫn tuân §7.1 token + `@/ui` |
| **`frontend-design`** | Trang/component cần **hướng visual rõ** (marketing, artifact) — bổ sung khi `design-taste-frontend` chưa đủ ngữ cảnh |
| **`minimalist-ui`** | Giao diện editorial/tối giản (user area, content-heavy) — **vẫn** dùng token theme + `@/ui` làm nền |
| **`imagegen-frontend-web`** | User cần **mockup/reference ảnh** từng section web (1 section = 1 ảnh) trước khi code |
| **`imagegen-frontend-mobile`** | Tương tự cho mobile |
| **`industrial-brutalist-ui`** | Chủ đích brutal/industrial (khi skill đã cài đủ file) |

### Quy trình gợi ý (AI)

1. Xác định loại màn: **admin CRUD** → §4.1 + `shadcn`; **user/public đẹp** → **Use `design-taste-frontend` skill** (landing, redesign); thêm `frontend-design` hoặc `minimalist-ui` nếu brief yêu cầu.
2. **Đọc** `CCB_WEB/.agents/skills/<skill>/SKILL.md` tương ứng (không đoán nội dung).
3. Code trong `features/`, reuse `@/ui` + theme; không copy nguyên palette/font skill nếu trái §7.1/§8.
4. Cần hình minh họa section → `imagegen-frontend-web` / `mobile` **trước**, rồi implement theo reference.

### Cài thêm skill

- Chỉ cài vào `CCB_WEB/.agents/skills/`; cập nhật **`CCB_WEB/.agents/skills-lock.json`** (một nguồn).
- Không tạo lại `doc/frontend/skills-lock.json`.

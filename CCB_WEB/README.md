# CCB Web (Frontend)

React 19 + Vite + Tailwind v4 + shadcn/ui.

## Chạy dev

```bash
cd CCB_WEB
npm install
npm run dev
```

1. Backend chạy tại `http://localhost:5062`
2. Copy `.env.example` → `.env` (nếu cần đổi URL API)
3. Mở **http://localhost:5173/login** — đăng nhập `admin@ccb.vn` / `123456`
4. Vào **http://localhost:5173/admin/users** — dữ liệu lấy từ `GET /api/users` (không dùng mock)

## Shared admin CRUD

`src/components/shared/admin-crud/`:

- `PageHeader`, `TableToolbar`, `DataTable`, `PaginationControls`
- `CreateEditDialog`, `DeleteConfirmDialog`
- `EmptyState`, `LoadingState`, `TableRowActions`

Trang mẫu: `src/pages/admin/shared/UsersPage.tsx` (mock data).

## Đa ngôn ngữ + theme

| Thư mục | Vai trò |
|---------|---------|
| `src/i18n/vi.json`, `en.json` | Chuỗi UI theo namespace (`menu.*`, `common.*`, `users.*`, ...) |
| `src/i18n/I18nProvider.tsx` | Context + `useI18n()` + `useT()`. Lưu `localStorage["ccb.locale"]` |
| `src/theme/ThemeProvider.tsx` | `light` / `dark` / `system`. Lưu `localStorage["ccb.theme"]` |
| `src/components/layout/LanguageSwitcher.tsx`, `ThemeToggle.tsx` | Nút đổi ngôn ngữ / theme trong header |

Dùng trong component:

```tsx
import { useI18n } from "@/i18n/I18nProvider";
const { t, locale, setLocale } = useI18n();
t("users.delete_description", { name: user.fullName });
```

Backend lưu lựa chọn user qua `User.PreferredLanguage` / `PreferredTheme` (`PUT /api/auth/me`).

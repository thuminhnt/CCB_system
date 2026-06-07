# Ghi chú: đa ngôn ngữ và light/dark theme

## 1. Kết luận ngắn

- Đa ngôn ngữ và light/dark theme chủ yếu là việc của frontend.
- Backend chỉ tham gia khi cần lưu lựa chọn của user, đồng bộ giữa thiết bị, hoặc sinh nội dung theo ngôn ngữ.
- JSON thường dùng để chứa chuỗi dịch, không phải chỉ là "gán biến", mà là nơi lưu key/value cho từng ngôn ngữ.

## 2. Đa ngôn ngữ

### Frontend

- Lưu chuỗi theo dạng resource, ví dụ `vi.json`, `en.json`.
- UI chỉ render theo key, ví dụ `auth.login.title`, `menu.home`, `button.save`.
- Khi user đổi ngôn ngữ, frontend đổi locale hiện tại và load resource tương ứng.

### Backend

- Backend không nên tự chịu trách nhiệm dịch toàn bộ giao diện.
- Backend chỉ nên:
  - lưu language preference của user trong database nếu cần,
  - trả message theo locale cho email, thông báo, validation, export PDF,
  - dùng locale khi tạo nội dung động.

### Cách lưu phổ biến

- Trong bảng `Users`, thêm cột như `PreferredLanguage` nếu muốn lưu ngôn ngữ mặc định.
- Có thể gửi ngôn ngữ qua header, query string, hoặc claim trong JWT.
- Nếu dùng ASP.NET Core, backend có thể đọc locale từ request rồi trả message phù hợp.

## 3. Light/Dark theme

### Frontend

- Theme nên được điều khiển bằng CSS variables hoặc class như `light` / `dark`.
- Frontend chịu trách nhiệm đổi màu nền, chữ, border, shadow, icon.
- Nên lưu trạng thái theme ở localStorage hoặc state global để nhớ lựa chọn người dùng.

### Backend

- Backend chỉ cần lưu preference nếu muốn đồng bộ theme giữa nhiều thiết bị.
- Backend không cần render giao diện light/dark.
- Nếu hệ thống có dashboard hoặc email template, backend có thể chọn template phù hợp theme trong một số trường hợp đặc biệt, nhưng đây không phải luồng chính.

### Cách lưu phổ biến

- Thêm cột như `PreferredTheme` với giá trị `light` hoặc `dark`.
- Frontend đọc giá trị này sau khi đăng nhập để set theme ban đầu.

## 4. Khuyến nghị cho hệ thống này

- Dùng frontend để xử lý toàn bộ đổi ngôn ngữ và theme.
- Dùng backend để lưu `PreferredLanguage` và `PreferredTheme` trong profile user.
- Dùng JSON resource cho text UI.
- Dùng backend locale chỉ cho message động, validation, email, và thông báo.

## 5. Mẫu cấu trúc dữ liệu gợi ý

```json
{
  "preferredLanguage": "vi",
  "preferredTheme": "dark"
}
```

## 6. Nguyên tắc nhớ nhanh

- JSON resource = chứa chuỗi dịch.
- Frontend = render theo ngôn ngữ/theme.
- Backend = lưu preference và sinh nội dung động khi cần.

---

## 7. Trạng thái triển khai trong dự án (2026-05-22)

### Frontend (`CCB_WEB`)

| Thành phần | File |
|------------|------|
| Resource | `src/i18n/vi.json`, `src/i18n/en.json` |
| Context + `t()` | `src/i18n/I18nProvider.tsx` (`useI18n`, `useT`) |
| Theme | `src/theme/ThemeProvider.tsx` — `light` / `dark` / `system`, lưu `localStorage["ccb.theme"]` |
| Switcher | `src/components/layout/LanguageSwitcher.tsx`, `ThemeToggle.tsx` |
| Áp dụng | `AdminLayout` header, toàn bộ `shared/admin-crud/*` và `UsersPage` |

- Locale mặc định: đọc `localStorage["ccb.locale"]` → fallback `navigator.language` → `vi`.
- Theme mặc định: đọc `localStorage["ccb.theme"]` → `system`, listen `prefers-color-scheme`.
- Mọi UI string render qua `t("namespace.key", { params })`; placeholder dạng `{name}` được interpolate.

### Backend (`CCB_API`)

| Thành phần | File |
|------------|------|
| Cột preference | `Models/User.cs` — `PreferredLanguage` (default `"vi"`), `PreferredTheme` (default `"system"`) |
| Migration | `Migrations/20260522111120_AddUserPreferences.cs` |
| DTO trả về | `DTOs/Users/UserDto.cs` — thêm 2 trường |
| DTO cập nhật | `DTOs/Users/UpdateUserRoleRequest.cs` — `UpdateUserRequest.PreferredLanguage/Theme` |
| Service | `Services/AuthService.cs` — `UpdateMeAsync` ghi 2 trường |

- API hiện tại: `PUT /api/auth/me` chấp nhận `preferredLanguage`, `preferredTheme`.
- `GET /api/auth/me` trả 2 trường để frontend khôi phục lựa chọn sau khi login.
- Lỗi/validation/success vẫn dùng `messageKey` (xem `error_message_key_guide.md`) — đảm bảo đồng bộ với i18n FE.

### Luồng tổng

1. FE đọc `localStorage` để khởi tạo locale + theme trước render.
2. Sau khi login, FE đồng bộ lựa chọn từ `GET /me`:
   - nếu khác `localStorage` → áp dụng theo backend (đa thiết bị);
   - nếu user đổi trong UI → `PUT /me` để lưu lại.
3. Backend gửi message theo `messageKey`; FE map qua resource hiện tại.
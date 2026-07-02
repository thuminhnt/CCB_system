# RULES_FRONTEND (đã chuyển)

Nội dung đã chuyển sang **`.cursor/rules/CCB-frontend.mdc`** — Cursor tự áp dụng mọi session (`alwaysApply: true`).

Không cần `@` đính kèm thủ công nữa. Vẫn đọc thêm: [`doc/folder_structure.md`](../folder_structure.md), [`.cursor/rules/CCB-backend.mdc`](../../.cursor/rules/CCB-backend.mdc), [`doc/frontend/user/user_data_coverage_audit.md`](user/user_data_coverage_audit.md).

## Font toàn site (chỉ 2 font)

Chi tiết đầy đủ: **`.cursor/rules/CCB-frontend.mdc` §7.3**.

- **Heading/title:** Merriweather (`var(--font-heading)`, fallback `Merriweather, serif`).
- **Body/UI:** Be Vietnam Pro (`var(--font-body)`, fallback `Be Vietnam Pro, sans-serif`).
- Khai báo **một lần** ở global `src/styles/index.css` (@import Google Fonts + `:root` + `@layer base`); component **kế thừa**, không tự import/đổi font.
- **Cấm** font khác (Inter, Arial, Times New Roman, Georgia, Playfair Display, Cormorant Garamond, Roboto, `system-ui`…) và không rải `font-family` tên font cụ thể trong component — dùng biến `--font-heading` / `--font-body` (alias `--uc-serif` / `--uc-sans`).

## Scrollbar dùng chung

Chi tiết đầy đủ: **`.cursor/rules/CCB-frontend.mdc` §8.2**.

- Scrollbar style **đồng nhất toàn app** tại `src/shared/ui/scrollbar.css` (import global trong `main.tsx`) — **không** tự viết `::-webkit-scrollbar` trong feature.
- Vùng cuộn mới: dùng `<ScrollArea>` từ `@/shared/ui`; vùng cuộn bằng CSS sẵn có: thêm class `ccb-scroll`.
- Đổi màu thumb theo ngữ cảnh qua biến `--ccb-scroll-thumb` / `--ccb-scroll-thumb-hover` / `--ccb-scroll-size` — không hard-code màu.

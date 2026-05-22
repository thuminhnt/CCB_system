# RULES_FRONTEND

Bộ rule này dùng cho frontend React của dự án. Nội dung được viết để áp dụng cho TSX, hooks, component structure, styling, và UI library theo hướng dễ mở rộng.

## 1. Mục tiêu

- Giữ code frontend nhất quán, dễ đọc, dễ bảo trì.
- Ưu tiên typed safety trong TypeScript.
- Tách rõ UI, state, data fetching, và business logic.
- Viết component nhỏ, reusable, có thể ghép lại thành page hoàn chỉnh.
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

## 6. Quy tắc JSX / template

- JSX phải dễ đọc, không để logic dài ngay trong markup.
- Điều kiện render nên ngắn gọn; nếu phức tạp, tách ra biến hoặc component con.
- Danh sách phải có `key` ổn định.
- Không lồng JSX quá sâu nếu có thể tách block.
- Với action trong table, nên dùng icon button thay vì chữ nếu mục tiêu là giao diện gọn.
- Với CRUD admin, table là trung tâm, các action phụ nên gom vào menu hoặc dialog khi phù hợp.

## 7. Quy tắc styling

- Ưu tiên SCSS module, SCSS component, Tailwind, hoặc hệ style đang dùng của project.
- Dùng token/theme variable nếu dự án có sẵn.
- Không hard-code màu nếu đã có design tokens.
- Layout phải responsive từ desktop xuống mobile.
- Không lạm dụng `!important`.
- Không nhét toàn bộ style vào một file quá lớn nếu có thể tách.
- Tránh style trùng lặp giữa các component.

## 8. Quy tắc UI library

- Nếu dự án đang dùng shadcn/ui, ưu tiên component của shadcn cho form, dialog, dropdown, button, input, table helpers.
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
- Icon actions như view/edit/delete nên nằm ở cột cuối.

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
- component có bị quá lớn không
- JSX có quá rối không
- logic fetch/state có bị lặp không
- style có responsive không
- có hard-code màu/text không
- có mock data hoặc data giả trong luồng frontend không
- action icon đã có tooltip hoặc aria-label chưa
- form/dialog/table có tái sử dụng được không

## 12. Rule ưu tiên

Nếu có xung đột giữa đẹp code và an toàn hành vi, ưu tiên:

1. Giữ đúng behavior.
2. Giữ type an toàn.
3. Giữ UI nhất quán.
4. Sau đó mới tối ưu refactor.

## 13. Ghi chú cho dự án này

- Backend của hệ thống đã có rule riêng ở `CCB_API/doc/backend_code_rules.md`.
- Frontend nên đọc `messageKey` để hiển thị message theo locale.
- Với admin UI, nên ưu tiên pattern table + toolbar + dialog + icon actions.

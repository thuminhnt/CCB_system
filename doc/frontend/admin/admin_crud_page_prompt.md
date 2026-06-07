# Prompt: Admin CRUD Page với shadcn

## Mục tiêu

Tạo một admin CRUD page theo phong cách hiện đại, gọn, sạch, dễ mở rộng. Giao diện ưu tiên dùng shadcn/ui và Tailwind CSS, phù hợp cho dashboard quản trị dữ liệu.

## Yêu cầu chung

- Dùng shadcn/ui làm nền tảng component.
- Giao diện sạch, rõ ràng, có phân cấp tốt.
- Code tách nhỏ component, dễ tái sử dụng.
- Tránh làm tất cả trong một file lớn.
- Hỗ trợ responsive trên desktop và mobile.
- Ưu tiên UX rõ ràng cho admin: xem danh sách, tìm kiếm, lọc, thêm mới, sửa, xóa.

## Các phần nên có trong một trang CRUD admin

- Header: tiêu đề trang, mô tả ngắn, nút thêm mới.
- Toolbar: search, filter, sort, refresh, export nếu cần.
- Table: hiển thị danh sách dữ liệu chính.
- Row actions: dùng icon cho view, edit, delete, more actions; có thể thêm tooltip hoặc aria-label để dễ truy cập.
- Row actions nên đặt ở cột cuối, căn phải, dùng icon button size nhỏ để tiết kiệm không gian.
- Các action thường nằm trong 1 hàng ngang: `view`, `edit`, `delete`, và `more` nếu cần thêm thao tác phụ.
- Pagination: chuyển trang, chọn số dòng mỗi trang.
- Create/Edit form: dùng Dialog hoặc Sheet.
- Confirm delete: dùng AlertDialog.
- Loading state: skeleton hoặc spinner.
- Empty state: hiển thị khi không có dữ liệu.
- Bulk actions: chỉ thêm nếu cần chọn nhiều dòng.

## Cách tổ chức component

- `PageHeader`
- `TableToolbar`
- `DataTable`
- `PaginationControls`
- `CreateEditDialog`
- `DeleteConfirmDialog`
- `EmptyState`
- `LoadingState`

## Icon gợi ý cho action

- `Eye` cho xem chi tiết.
- `Pencil` hoặc `PencilLine` cho sửa.
- `Trash2` cho xóa.
- `MoreHorizontal` cho menu thao tác thêm.
- `RefreshCw` cho làm mới danh sách nếu cần.
- `Search` cho ô tìm kiếm.
- `Plus` cho nút thêm mới.

## Cách dùng action icon trong table

- Dùng `Button` variant `ghost` hoặc `outline` với size nhỏ để action trông gọn.
- Mỗi icon button nên có `aria-label` rõ ràng, ví dụ `View user`, `Edit user`, `Delete user`.
- Nếu có tooltip, hiển thị tooltip khi hover để người dùng hiểu ý nghĩa icon.
- Với action phụ, có thể gom vào dropdown bằng `DropdownMenu`.
- Nếu có thao tác nguy hiểm như delete, luôn tách riêng và làm nổi bật bằng màu cảnh báo.

## Bố cục hành vi đề xuất

- Cột đầu tiên có thể là checkbox nếu cần bulk actions.
- Các cột chính hiển thị dữ liệu nội dung.
- Cột cuối cùng là action column, chỉ chứa icon button.
- Khi màn hình nhỏ, action phụ có thể thu vào menu `MoreHorizontal` để tránh chật chội.

## Hướng thiết kế

- Layout nên nhẹ, rõ, không rối.
- Dùng card hoặc section để chia khối.
- Nút chính nổi bật, nút phụ tiết chế.
- Table là trung tâm, các chức năng khác hỗ trợ xung quanh.
- Các action trong table nên ưu tiên icon button thay vì chữ để giao diện gọn hơn.
- Nếu có theme light/dark thì dùng CSS variables hoặc class theo hệ thống hiện có.

## Logic cần tự xử lý

- State cho `search`, `filters`, `page`, `pageSize`, `sort`.
- Fetch data theo query parameters.
- Mở/đóng dialog tạo mới và chỉnh sửa.
- Xóa dữ liệu có xác nhận trước.
- Đồng bộ lại danh sách sau khi create/update/delete.

## Ví dụ hành vi mong muốn

- Người dùng nhập search thì danh sách lọc theo từ khóa.
- Chuyển trang thì gọi lại API với page hiện tại.
- Bấm `New` thì mở dialog tạo mới.
- Bấm icon `Edit` ở một dòng thì mở dialog với dữ liệu đã đổ sẵn.
- Bấm icon `Delete` thì mở confirm dialog trước khi xóa.
- Hover vào icon action thì có tooltip hoặc title rõ ràng.
- Bấm `MoreHorizontal` thì mở menu phụ nếu có thêm thao tác khác ngoài view/edit/delete.

## Lưu ý cho AI sinh code

- Ưu tiên code sạch, dễ đọc, chia component hợp lý.
- Không nhét toàn bộ logic vào một component duy nhất.
- Nếu cần, tạo thêm hook riêng cho data fetching và pagination.
- Nếu có thể, dùng một pattern thống nhất cho nhiều page CRUD khác nhau.

## Output mong muốn

Sinh ra một admin CRUD page mẫu có đầy đủ:

- danh sách dữ liệu
- tìm kiếm
- phân trang
- tạo mới
- sửa
- xóa
- loading/empty state
- component tách riêng, dễ tái sử dụng

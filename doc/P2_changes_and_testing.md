# P2 – Tổng hợp thay đổi & hướng dẫn test

Tài liệu này liệt kê các tính năng mới của đợt P2 (Platform + Admin) và cách kiểm thử thủ công.

## Chuẩn bị

1. **Backend** (`CCB_API`): dừng process cũ rồi chạy lại
   ```bash
   dotnet run
   ```
   > Lưu ý: nếu build báo lỗi `file locked ... CCB_API.exe` nghĩa là API đang chạy — dừng process trước khi build.

2. **Frontend** (`CCB_WEB`):
   ```bash
   npm install   # đã thêm @microsoft/signalr
   npm run dev
   ```

3. Đăng nhập tài khoản **admin** để test khu vực quản trị.

---

## 1. Real-time notifications (SignalR)

**Thay đổi**
- API: Hub mới `/hubs/notifications` (`Hubs/NotificationHub.cs`), mỗi user join group theo `userId`. `NotificationService` bắn event `notificationReceived` ngay sau khi tạo thông báo.
- FE: `shared/notifications/notificationHub.ts` (SignalR client), `useNotifications` kết nối hub + poll dự phòng mỗi 2 phút.

**Cách test**
1. Đăng nhập user A ở tab 1, mở chuông thông báo.
2. Ở tab 2 (admin) gửi thông báo tới user A (xem mục Announcement Center bên dưới).
3. Badge số chưa đọc của user A **tự cập nhật ngay** (không cần refresh).
4. Kiểm tra tab Network: có kết nối WebSocket tới `/hubs/notifications` (status 101).

---

## 2. Announcement Center (Admin)

**Thay đổi**
- Trang `/admin/announcements` — gửi thông báo tới: tất cả user, một user, theo vai trò, hoặc người đã đăng ký một sự kiện.

**Cách test**
1. Vào `/admin/announcements`.
2. Chọn đối tượng nhận → nhập tiêu đề/nội dung → gửi.
3. Đăng nhập user đích, kiểm tra nhận được thông báo (kết hợp test real-time ở mục 1).

---

## 3. Lên lịch xuất bản bài viết + Gỡ xuất bản sự kiện lịch sử

**Thay đổi**
- API bài viết:
  - `PUT /api/articles/{id}/publish` nhận body tùy chọn `{ "publishAt": "<ISO datetime>" }`.
  - Nếu `publishAt` ở tương lai → status = `scheduled`; đến giờ, `ScheduledPublishBackgroundService` (chạy mỗi 1 phút) tự đổi sang `published`.
  - Nếu không có / quá khứ → xuất bản ngay.
- API sự kiện lịch sử: `PUT /api/historical-events/{id}/unpublish` → đưa về `draft`.
- FE: dialog "Lên lịch xuất bản" (`ArticleScheduleDialog`), thêm status `scheduled`; action "Gỡ xuất bản" ở historical events.

**Cách test — Lên lịch bài viết**
1. Vào `/admin/articles`, chọn 1 bài draft → action **Lên lịch xuất bản**.
2. Chọn thời điểm **tương lai gần** (vd +2 phút) → Lưu lịch. Trạng thái chuyển `Đã lên lịch`.
3. Chờ tới giờ (≤ 1 phút sau mốc), refresh danh sách → trạng thái tự chuyển `Đã xuất bản`.
4. Test xuất bản ngay: chọn thời điểm hiện tại/quá khứ → xuất bản luôn.

**Cách test — Gỡ xuất bản sự kiện**
1. Vào `/admin/historical-events`, chọn 1 sự kiện đã xuất bản → action **Gỡ xuất bản (nháp)**.
2. Trạng thái về `Nháp`; kiểm tra ở cổng công khai sự kiện không còn hiển thị.

---

## 4. Media: phân trang admin + validate upload

**Thay đổi**
- API:
  - `GET /api/media/admin?page=&pageSize=&search=&entityType=` (chỉ admin, phân trang phía server).
  - Validate khi upload (`MediaUploadValidator`):
    - Ảnh: `jpeg/png/webp/gif`, tối đa **10MB**.
    - Video: `mp4/webm/quicktime`, tối đa **50MB**.
    - Tài liệu: `pdf/doc/docx/txt`, tối đa **15MB**.
    - Sai loại → lỗi `media.invalid_type`; quá lớn → `media.file_too_large`.
- FE: `useMediaList` dùng phân trang server.

**Cách test**
1. Vào `/admin/media`: danh sách phân trang, tìm kiếm/lọc theo entity chạy đúng khi lật trang.
2. Upload file ảnh hợp lệ → thành công.
3. Upload file sai định dạng (vd `.exe`) → báo lỗi "Loại file không được hỗ trợ".
4. Upload ảnh > 10MB → báo lỗi "File vượt quá giới hạn kích thước".

---

## 5. Search: gợi ý (autocomplete) + thumbnail

**Thay đổi**
- API: `GET /api/search/suggest?query=&limit=` trả gợi ý nhanh; kết quả search có thêm `imageUrl` (sự kiện lịch sử, bài viết).
- FE: dropdown gợi ý có debounce trong `PortalSearchFilters`, thumbnail trong `SearchResultsPanel`.

**Cách test**
1. Mở trang tìm kiếm ở cổng công khai.
2. Gõ vài ký tự → dropdown gợi ý hiện ra (có nhãn loại: bài viết / sự kiện...).
3. Chọn 1 gợi ý → điều hướng đúng trang chi tiết.
4. Xem kết quả tìm kiếm: các mục có ảnh hiển thị thumbnail.

---

## 6. Các tiện ích admin khác (đã có từ trước trong P2)

- **Export CSV**: nút xuất ở Audit logs và Event registrations.
- **Bulk actions**: chọn nhiều dòng → xuất bản/xóa hàng loạt (articles, historical events), đánh dấu tham dự (event registrations).
- **Dashboard drill-down**: click legend biểu đồ + badge (chờ duyệt, kết nối, bản nháp, sự kiện sắp tới) → nhảy tới trang đã lọc.
- **Moderation Hub**: `/admin/moderation` — xem/xóa bài cộng đồng.

---

## Kiểm tra build

- Frontend: `npm run build` — pass.
- Backend: `dotnet build` — pass (nếu API đang chạy sẽ lock file `.exe`, hãy dừng trước khi build).

## Ghi chú cấu hình

- SignalR đi qua CORS + JWT (`OnMessageReceived` cho path `/hubs`). Nếu deploy khác domain, đảm bảo `VITE_API_URL` trỏ đúng và CORS cho phép credentials.

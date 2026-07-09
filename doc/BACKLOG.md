# Backlog — việc chưa hoàn thành (CCB_system)

> **Cập nhật:** 2026-07-09 (lần 3 — thêm 2.4, 2.5)  
> **Nguồn:** audit checklist nội bộ + đối chiếu `CCB_WEB/` và `CCB_API/`.  
> **Mục đích:** ghi gap thực tế giữa yêu cầu và code hiện tại — không thay thế [`PROJECT_SPEC.md`](PROJECT_SPEC.md) hay checklist đề tài trong [`chuyende.txt`](chuyende.txt).

---

## Tóm tắt

| Trạng thái | Số mục |
|------------|--------|
| **NOT DONE** | 2 |
| **PARTIAL** | 4 |
| **UNKNOWN** | 1 |
| **DONE (vừa đóng)** | 6 — xem phụ lục |

**Ưu tiên tiếp theo:** 2.1 Gợi ý profile → 3.1 Đăng ký sự kiện → 2.3 Nhân vật history → 2.2 Thư viện figure → 1.1 Lighthouse.

---

## 1. Phi chức năng / vận hành

### 1.1 Đo tốc độ tải web — NOT DONE

**Mô tả gap:** Chưa có báo cáo đo hiệu năng thực tế (Lighthouse, WebPageTest, web-vitals). Chỉ có ghi chú định hướng trong tài liệu đề tài và rule frontend — không có baseline số liệu.

**Bằng chứng:**
- `CCB_WEB/package.json` — không script Lighthouse / web-vitals.
- Không thư mục `doc/performance/` hay file báo cáo đo tải.

**Hướng xử lý đề xuất:**
- Chạy Lighthouse (hoặc PageSpeed Insights) trên các route: `/`, `/news`, `/user/library`, `/user/history`, `/admin/dashboard`.
- Lưu báo cáo HTML/JSON vào `doc/performance/` hoặc ghi bảng baseline (LCP, FCP, TBT, bundle size) trong doc này.
- (Tuỳ chọn) thêm script `npm run lighthouse` cho CI/local.

---

### 1.2 CORS production — DONE (2026-07-09)

`Cors:AllowedOrigins` trong `appsettings.json`; `Program.cs` đọc config, fallback `App:FrontendBaseUrl`.

---

### 1.3 Audit bảo mật backend — PARTIAL

**Đã xong:** 500 không trả `exception.Message` client (`ExceptionMiddleware.cs`).

**Còn lại:** checklist OWASP; rà endpoint public field nhạy cảm.

---

## 2. Frontend — User / Public portal

### 2.1 Gợi ý CCB liên quan profile — PARTIAL (đánh x sai)

**Mô tả gap:** API và UI gợi ý kết nối đã có trên trang **Kết nối**, nhưng **chưa** gắn trên trang **Hồ sơ cá nhân**. `ProfileCompletenessMeter` chỉ gợi ý hoàn thiện field — khác nghĩa với gợi ý CCB liên quan.

**Bằng chứng:**
- Có: `GET /api/veterans/{id}/suggestions`, `ConnectionSuggestionsPanel` trong `CCB_WEB/src/features/user/connections/UserConnectionsPage.tsx`.
- Thiếu: `CCB_WEB/src/shared/profile/ProfilePage.tsx` không import `ConnectionSuggestionsPanel`.

**Hướng xử lý đề xuất:**
- Embed `ConnectionSuggestionsPanel` trên profile veteran (điều kiện role + đủ dữ liệu gợi ý).
- i18n mô tả rõ “gợi ý kết nối” vs “hoàn thiện hồ sơ”.

---

### 2.2 Thư viện số chưa khớp admin — PARTIAL

**Mô tả gap:** Admin quản lý media cho cả `historical_event` và `historical_figure`, kể cả file chưa gắn (`unassigned`). Thư viện user chỉ nhóm media `entityType === "historical_event"` và chỉ hiện sự kiện **có file media**.

**Bằng chứng:**
- `CCB_WEB/src/features/user/library/libraryEventGrouping.ts` — hằng `HISTORICAL_EVENT_ENTITY = "historical_event"`; vòng lặp bỏ qua `historical_figure`.
- `CCB_WEB/src/shared/media/AssignMediaDialog.tsx` — hỗ trợ gắn `historical_figure`.
- `CCB_WEB/src/features/admin/media/MediaPage.tsx` — filter unassigned + nhiều entity type.

**Hướng xử lý đề xuất:**
- Mở rộng `libraryEventGrouping.ts` + UI `LibraryPage` cho media nhân vật (nhóm theo figure hoặc event cha).
- **Hoặc** ghi rõ product rule: “Thư viện chỉ hiển thị sự kiện có tư liệu” và đồng bộ copy UI/i18n — tránh admin/user hiểu khác nhau.

---

### 2.3 Nhân vật lịch sử trên cổng user — PARTIAL

**Mô tả gap:** Nhân vật tiêu biểu hiển thị trên **trang public chi tiết sự kiện**, nhưng **không** có trong cổng lịch sử user (`/user/history` — timeline/list).

**Bằng chứng:**
- Có: `CCB_WEB/src/features/public/history/HistoricalEventFiguresStrip.tsx` dùng trong `HistoricalEventPublicPage.tsx`.
- Thiếu: không reference `figure` trong `CCB_WEB/src/features/user/history/`.

**Hướng xử lý đề xuất:**
- Tái dùng `HistoricalEventFiguresStrip` hoặc card nhân vật trong `HistoricalEventsTimeline` / `HistoryEventCard`.
- API: `fetchHistoricalFiguresByEvent` (đã dùng ở public).

---

### 2.4 Timeline thư viện vs cổng lịch sử — DONE (2026-07-10)

**Engine chung:** `features/user/_shared/timeline/portalTimeline.ts` — gom theo `periodId`, cùng thứ tự sự kiện, pager 1 event/bước. History drawer liệt kê **đủ từng sự kiện** (không còn 1 hint/năm). Library rail + history drawer dùng cùng phases.

---

### 2.5 Profile — field còn thiếu UI — DONE (2026-07-09)

Select ngôn ngữ + giao diện trên `ProfilePage`; lưu `PUT /api/auth/me`; đồng bộ `I18nProvider` + `ThemeProvider` sau load/lưu.

---

## 3. Frontend — Admin

### 3.1 Gộp đăng ký sự kiện vào Sự kiện cộng đồng — NOT DONE

**Mô tả gap:** Danh sách người tham gia vẫn ở route riêng; từ sự kiện cộng đồng chỉ navigate sang trang khác.

**Bằng chứng:**
- `CCB_WEB/src/features/admin/community-events/CommunityEventsPage.tsx` — `onRegistrations` → `navigate('/admin/event-registrations?eventId=...')`.
- `CCB_WEB/src/App.tsx` — route `event-registrations` → `EventRegistrationsPage`.

**Hướng xử lý đề xuất:**
- Tab hoặc dialog “Người tham gia” trong `CommunityEventsPage`, tái dùng logic/list từ `EventRegistrationsPage`.

---

### 3.2 Đổi “bài viết” → “tin tức” — DONE (2026-07-09)

Sweep `articles.*` trong `vi.json` / `en.json` + label dashboard tin tức. Route `/admin/articles` giữ nguyên.

---

### 3.3 Tin nổi bật: `isFeatured` vs `viewCount` — DONE (2026-07-09)

`ArticleService.GetPortalAsync`: ưu tiên `IsFeatured` + `FeaturedOrder`, fallback `ViewCount`.

---

## 4. Cần xác minh

### 4.1 JSON duplicate — UNKNOWN

**Mô tả gap:** User đánh dấu đã sửa “json bị duplicate” nhưng không tìm thấy commit, note, hay script fix trong repo.

**Bằng chứng:**
- i18n `vi.json` / `en.json` — không trùng key cùng namespace (một số label giống nhau ở namespace khác là hợp lệ).
- Không validator JSON duplicate trong build.

**Hướng xử lý đề xuất:**
- Cần chỉ rõ file/commit hoặc triệu chứng (build fail, key trùng, seed JSON…) để đóng mục này.

---

## Sơ đồ phụ thuộc

```mermaid
flowchart TD
  subgraph admin [Admin]
    MediaPage[MediaPage event + figure]
    CommunityEvents[CommunityEventsPage]
    EventRegs[EventRegistrationsPage route riêng]
    Articles[ArticlesPage isFeatured]
  end
  subgraph userPortal [User/Public Portal]
    Library[LibraryPage chỉ event media]
    HistoryPortal[HistoryPage không figures]
    Profile[ProfilePage không suggestions]
    News[NewsHub featured theo ViewCount]
  end
  MediaPage -->|"gap figure media"| Library
  CommunityEvents -->|"navigate"| EventRegs
  Articles -->|"isFeatured không dùng portal"| News
  HistoryPortal -->|"thiếu"| FiguresStrip[HistoricalEventFiguresStrip]
```

---

## Phụ lục — Đã xong (tham chiếu nhanh)

Các mục sau **không** nằm trong backlog; liệt kê để tránh nhầm với việc còn lại.

| Mục | Ghi chú ngắn |
|-----|----------------|
| Xóa kiểm duyệt bài viết | `CommunityModerationPage` đã xóa; không route moderation |
| Xóa “việc cần xử lý” dashboard | `DashboardPage` không render block actions |
| Nhật ký hệ thống | `AuditLogsPage` + middleware + export |
| Đổi mật khẩu | `ChangePasswordDialog` + API auth |
| Hỏi đáp kéo di chuyển | `HelpChatWidget` + lưu vị trí localStorage |
| Chung tay / thiện nguyện (donate) | Community appeals type `charity`, bank/QR |
| Lượt xem không hardcode UI | `viewCount` từ DB/API; `recordViewOnce` |
| Tin nổi bật + hiện lượt xem (portal) | Sort/hiển thị theo `viewCount` trên news hub |
| Thẻ (tags) | Dùng trong form + filter lịch sử/tin tức |
| Redesign trang tin tức | `NewsHubPage`, `newsHub.css` |
| Gửi yêu cầu kết nối trang CCB | `VeteranConnectButton` trên trang veteran public |
| i18n admin “tin tức” (3.2) | `articles.*` vi/en + dashboard labels |
| CORS từ config (1.2) | `Cors:AllowedOrigins` + `Program.cs` |
| Ẩn exception.Message 500 (1.3) | `ExceptionMiddleware.cs` |
| Featured ưu tiên IsFeatured (3.3) | `ArticleService.GetPortalAsync` |
| Timeline đồng bộ history ↔ library (2.4) | `libraryEventGrouping.ts` — mọi event published; empty khi không có media |
| Profile language/theme (2.5) | `ProfilePage` + API preferences |

---

## Cách cập nhật doc này

1. Sau mỗi sprint / trước bảo vệ đề tài: chạy lại audit ngắn (grep + test tay route liên quan).
2. Chuyển mục **PARTIAL → DONE** khi có PR + bằng chứng file; xóa hoặc chuyển xuống phụ lục.
3. Thêm mục mới vào đúng section (phi chức năng / user / admin).
4. Giữ [`PROJECT_SPEC.md`](PROJECT_SPEC.md) cho spec nghiệp vụ; file này chỉ cho **gap thực tế code**.

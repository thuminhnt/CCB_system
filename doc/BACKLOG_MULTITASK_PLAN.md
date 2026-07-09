# Kế hoạch multitask — thực thi BACKLOG

> **Ngày:** 2026-07-09  
> **Nguồn:** [`BACKLOG.md`](BACKLOG.md)  
> **Quyết định product:** Thư viện user **mở rộng** hiển thị media `historical_figure`, đồng bộ với admin.  
> **Chiến lược:** **một agent, lần lượt từ dễ → khó** (user chốt 2026-07-09). Không chạy song song nhiều subagent.

---

## Tổng quan

| Wave | Số agent | Mục tiêu |
|------|----------|----------|
| **Wave 1** | 10 agent song song | Toàn bộ mục NOT DONE + PARTIAL (trừ UNKNOWN) |
| **Wave 2** | 1 agent | Cập nhật `BACKLOG.md` + `npm run build` smoke |
| **Blocked** | — | 4.1 JSON duplicate — chờ user chỉ file/triệu chứng |

```mermaid
flowchart LR
  subgraph wave1 [Wave 1 parallel]
    A1[1.1 Perf]
    A2[1.2 CORS]
    A3[1.3 Security]
    B1[2.1 Profile suggestions]
    B2[2.2 Library figures]
    B3[2.3 History figures]
    B4[2.4 Timeline UX]
    B5[2.5 Profile prefs]
    C1[3.1 Event regs]
    C2[3.2 i18n news]
    C3[3.3 isFeatured]
  end
  wave1 --> wave2[Wave 2 merge + BACKLOG]
```

---

## Ma trận subagent (Wave 1)

Mỗi block dưới đây = **một Task subagent** (`run_in_background: true`). Copy nguyên prompt khi launch.

---

### Agent 1.1 — Đo tốc độ tải web

| | |
|---|---|
| **Backlog** | §1.1 NOT DONE |
| **Phạm vi** | Doc + script tuỳ chọn; **không** đổi UX |
| **File chính** | `doc/performance/` (mới), `CCB_WEB/package.json` (script optional) |
| **Deliverable** | Báo cáo Lighthouse JSON/HTML cho `/`, `/news`, `/user/library`, `/user/history`, `/admin/dashboard`; bảng baseline LCP/FCP/TBT trong `doc/performance/README.md` |
| **Verify** | File báo cáo tồn tại; API + FE đang chạy khi đo |
| **Conflict** | Thấp |

**Prompt gợi ý:** Đo Lighthouse các route trên; lưu `doc/performance/`; thêm `npm run lighthouse` nếu hợp lý; không sửa feature code.

---

### Agent 1.2 — CORS production

| | |
|---|---|
| **Backlog** | §1.2 PARTIAL |
| **Phạm vi** | Backend only |
| **File chính** | `CCB_API/Program.cs`, `CCB_API/appsettings.json`, `appsettings.Development.json` |
| **Deliverable** | `Cors:AllowedOrigins` trong config; đọc từ env/appsettings; giữ localhost dev |
| **Verify** | FE `5173` vẫn gọi API được; ghi chú deploy trong comment hoặc README ngắn |
| **Conflict** | Thấp |

---

### Agent 1.3 — Bảo mật response 500

| | |
|---|---|
| **Backlog** | §1.3 PARTIAL |
| **Phạm vi** | `ExceptionMiddleware` + rà nhanh endpoint public |
| **File chính** | `CCB_API/Middleware/ExceptionMiddleware.cs` |
| **Deliverable** | 500 không trả `exception.Message` client; chỉ `code`, `messageKey`, `traceId`; log đầy đủ server-side |
| **Verify** | Build `dotnet build`; không đổi contract success |
| **Conflict** | Thấp |

---

### Agent 2.1 — Gợi ý CCB trên Profile

| | |
|---|---|
| **Backlog** | §2.1 PARTIAL |
| **Phạm vi** | Frontend |
| **File chính** | `CCB_WEB/src/shared/profile/ProfilePage.tsx`, tái dùng `ConnectionSuggestionsPanel` |
| **Deliverable** | Panel gợi ý kết nối trên profile **veteran** (role guard); i18n key mới namespace `profile.suggestions.*` |
| **Verify** | `npm run build`; test veteran login → `/admin/profile` hoặc route profile |
| **Conflict** | **Trung bình** — cùng file với Agent 2.5 → **chạy sau 2.5** hoặc gộp nếu conflict |

---

### Agent 2.2 — Thư viện số: media nhân vật

| | |
|---|---|
| **Backlog** | §2.2 PARTIAL |
| **Quyết định** | **extend_figure** — hiển thị `historical_figure` |
| **File chính** | `libraryEventGrouping.ts`, `useLibraryVisualData.ts`, `LibraryPage.tsx`, `libraryPage.css` |
| **Deliverable** | Nhóm media figure (theo event cha hoặc section riêng); fetch/list đủ entity types admin hỗ trợ; không mock data |
| **Verify** | `npm run build`; thư viện hiện ảnh gắn figure từ admin |
| **Conflict** | **Cao** với 2.4 nếu cùng sửa `LibraryPage` — 2.2 làm structure trước, 2.4 chỉ thêm hint |

---

### Agent 2.3 — Nhân vật trên cổng lịch sử user

| | |
|---|---|
| **Backlog** | §2.3 PARTIAL |
| **File chính** | `features/user/history/HistoricalEventsTimeline.tsx`, `HistoryEventCard.tsx`, tái dùng `HistoricalEventFiguresStrip` |
| **Deliverable** | Strip/card nhân vật trên timeline/list user; API `fetchHistoricalFiguresByEvent` |
| **Verify** | `npm run build`; `/user/history` có nhân vật khi event có data |
| **Conflict** | Thấp–trung bình (khác folder library) |

---

### Agent 2.4 — Timeline UX: giải thích khác biệt

| | |
|---|---|
| **Backlog** | §2.4 PARTIAL |
| **File chính** | `LibraryPage.tsx` (hint only), `HistoryPage` / header timeline, `vi.json` + `en.json` |
| **Deliverable** | Copy/i18n + tooltip mô tả: lịch sử = mọi sự kiện; thư viện = sự kiện có tư liệu (+ figure sau 2.2) |
| **Verify** | Không đổi logic lọc trừ khi thống nhất với 2.2; build pass |
| **Conflict** | **Chạy sau Agent 2.2** (cùng `LibraryPage`) |

---

### Agent 2.5 — Profile: language / theme

| | |
|---|---|
| **Backlog** | §2.5 PARTIAL |
| **File chính** | `ProfilePage.tsx`, `profile.types.ts`, service `GET/PUT /api/auth/me` |
| **Deliverable** | Select `preferredLanguage`, `preferredTheme`; đồng bộ `ThemeProvider` + `I18nProvider` sau save |
| **Verify** | `npm run build`; đổi theme/language persist qua API |
| **Conflict** | **Trung bình** — `ProfilePage.tsx` shared với 2.1 → **ưu tiên chạy 2.5 trước 2.1** |

---

### Agent 3.1 — Gộp đăng ký sự kiện

| | |
|---|---|
| **Backlog** | §3.1 NOT DONE |
| **File chính** | `CommunityEventsPage.tsx`, `EventRegistrationsPage.tsx` (tách list component), `App.tsx` |
| **Deliverable** | Dialog/sheet “Người tham gia” trong sự kiện cộng đồng; tái dùng list/export; redirect route cũ → dialog hoặc deprecate |
| **Verify** | Admin xem người tham gia không cần rời trang events; build pass |
| **Conflict** | Thấp |

---

### Agent 3.2 — i18n “bài viết” → “tin tức”

| | |
|---|---|
| **Backlog** | §3.2 PARTIAL |
| **File chính** | `CCB_WEB/src/i18n/vi.json`, `en.json` — namespace `articles.*` |
| **Deliverable** | Thống nhất label UI “tin tức”; **giữ** route `/admin/articles` |
| **Verify** | `npm run build`; grep không còn “bài viết” trong `articles.*` user-facing |
| **Conflict** | **Cao** — nhiều agent thêm i18n → chỉ sửa prefix `articles.` |

---

### Agent 3.3 — Tin nổi bật: isFeatured

| | |
|---|---|
| **Backlog** | §3.3 PARTIAL |
| **File chính** | `CCB_API/Services/ArticleService.cs` (`GetPortalAsync`), có thể `NewsHubPage` / `NewsPortalTab` |
| **Deliverable** | Featured = `IsFeatured == true` (mới nhất), fallback `ViewCount`; list sort giữ hoặc document |
| **Verify** | Admin ghim bài → portal hero đúng bài; build BE + FE |
| **Conflict** | Thấp |

---

## Thứ tự launch (giảm conflict)

Do user chọn **mỗi task một subagent**, chia **2 batch** thay vì 1 batch 10 agent:

### Batch A — song song ngay (8 agent)

| Agent | Mục |
|-------|-----|
| 1.1 | Perf doc |
| 1.2 | CORS |
| 1.3 | Security 500 |
| 2.2 | Library figures |
| 2.3 | History figures |
| 2.5 | Profile prefs |
| 3.1 | Event regs merge |
| 3.3 | isFeatured |

### Batch B — sau Batch A (3 agent)

| Agent | Mục | Lý do chờ |
|-------|-----|-----------|
| 2.4 | Timeline UX | Sau 2.2 (LibraryPage) |
| 2.1 | Profile suggestions | Sau 2.5 (ProfilePage) |
| 3.2 | i18n articles | Sau các agent khác thêm i18n — sweep cuối |

### Batch C — đóng vòng (1 agent)

- `npm run build` (CCB_WEB)
- `dotnet build` (CCB_API)
- Cập nhật [`BACKLOG.md`](BACKLOG.md): chuyển mục DONE, ghi ngày
- Commit message gợi ý: `docs: close backlog items wave 1`

---

## Rủi ro & mitigations

| Rủi ro | Mitigation |
|--------|------------|
| Conflict `ProfilePage.tsx` | 2.5 trước 2.1 |
| Conflict `LibraryPage.tsx` | 2.2 trước 2.4 |
| Conflict `vi.json` / `en.json` | Agent 3.2 chạy cuối; agent khác chỉ thêm key namespace riêng |
| API chưa chạy khi test | Mỗi agent nhắc `dotnet run` + `npm run dev` theo rule frontend §12 |
| Scope creep | Mỗi agent **chỉ** sửa file trong bảng phạm vi |

---

## Tiêu chí đóng từng mục BACKLOG

| ID | Done khi |
|----|----------|
| 1.1 | Có `doc/performance/` + baseline số |
| 1.2 | CORS đọc từ config, không hard-code chỉ localhost |
| 1.3 | 500 không lộ `exception.Message` |
| 2.1 | Profile veteran có `ConnectionSuggestionsPanel` |
| 2.2 | Library hiển thị media `historical_figure` |
| 2.3 | `/user/history` có nhân vật |
| 2.4 | i18n/tooltip giải thích timeline vs library |
| 2.5 | UI preferredLanguage + preferredTheme |
| 3.1 | Người tham gia trong `CommunityEventsPage` |
| 3.2 | `articles.*` i18n thống nhất “tin tức” |
| 3.3 | Portal featured ưu tiên `IsFeatured` |
| 4.1 | **Blocked** — user cung cấp triệu chứng |

---

## Bước tiếp theo

1. User duyệt plan này.
2. Parent agent launch **Batch A** (8 subagent `run_in_background: true`).
3. Khi Batch A xong → **Batch B** (3 subagent).
4. **Batch C** merge + cập nhật BACKLOG.

Không launch implementation cho đến khi user xác nhận “chạy Batch A”.

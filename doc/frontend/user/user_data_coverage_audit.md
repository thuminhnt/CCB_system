# User portal — đối chiếu dữ liệu Backend ↔ Frontend

> **Mục đích:** Rà soát toàn bộ chức năng **user shell** (`UserLayout`), **veteran portal** (`VeteranLayout`), và các route **dùng chung** (profile, notifications) sau khi admin cập nhật dữ liệu.  
> **Cập nhật:** 2026-06-14 — `/story` Noomo redesign (Phase 1–5 + cleanup). FE user portal đủ contract + demo seed enrichment (`EnsureDemoEnrichmentAsync`).  
> **Code tham chiếu:** `CCB_WEB/src/features/user/`, `features/public/`, `features/veteran/`, `shared/profile/`, `CCB_API/Models/`, `CCB_API/DTOs/`, `CCB_API/Services/`, `CCB_API/Controllers/`, `CCB_API/Mappings/MappingProfile.cs`  
> **Rule FE:** [`RULES_FRONTEND.md`](../RULES_FRONTEND.md) §5.3, §5.5 · **Menu ảnh:** §1.1

---

## 1. Phạm vi & phân vai

| Vai trò | Shell / route gốc | Ghi chú |
|---------|-------------------|---------|
| **Khách (anonymous)** | `UserLayout` — `/`, `/history`, `/library`, … | Không cần đăng nhập cho hầu hết nội dung đọc |
| **User** (`role: user`) | Cùng `UserLayout` + `/user/hub` (auth) | Không có hồ sơ CCB; không đăng ký sự kiện / kết nối |
| **Veteran** | `VeteranLayout` — `/veteran/*` + cùng route public | Hồ sơ CCB, đăng ký sự kiện, kết nối đồng đội |
| **Chung (mọi role login)** | `/profile`, `/notifications` | `CrossRoleShellLayout` |

**Route thực tế** (khác `list_features.md` cũ — `/user/explore`, `/user/history` đã redirect):

```
/  /history  /history/:slug  /library  /story  /news  /news/:slug
/search  /veterans  /veterans/:id  /veterans/map  /events  /events/:id

[user login]     /user/hub
[veteran login]  /veteran/home  /veteran/registrations  /veteran/connections
[any login]      /profile  /notifications
```

### 1.1 Menu sidebar — chức năng nào **phải có hình** (`USER_NAV_ITEMS`)

Icon Lucide trên sidebar **không** thay ảnh nội dung. Bảng dưới: màn con / danh sách / chi tiết — chỗ nào backend có ảnh thì FE **bắt buộc** hiển thị (§9, §15).

| # | Menu (VI) | Route | Có ảnh từ backend? | Nguồn ảnh | Vị trí UI phải render | Trạng thái FE | Backlog |
|---|-----------|-------|-------------------|-----------|------------------------|---------------|---------|
| — | **Trang chủ** | `/` | **Có** | `MediaFile` `community_event`; `VeteranDto.avatarUrl` (tiếng nói CCB); hero PNG tĩnh chỉ khi không có API | Card sự kiện; avatar veteran; không thay ảnh API bằng fallback khi đã gắn media | ✅ media event (#9); fallback khi không có API | — |
| 1 | **Cổng lịch sử** | `/history`, `/history/:slug` | **Có** (chi tiết) | `GET /api/media?entityType=historical_event&entityId=`; nhân vật → `veteranId` + avatar qua `/veterans/:id` | **Detail:** hero/gallery ảnh; figure link CCB (avatar ở trang CCB). **List:** thumb ảnh đầu (optional UX) | ✅ detail + list thumb (#11, #6, #19) | — |
| 2 | **Thư viện số** | `/library` | **Có** (bắt buộc mạnh) | Tab **media:** `MediaFileDto.fileUrl` (`image`/`video`/`document`). Tab **bài viết:** `entityType=article` (cover) | Tab ảnh/video/tài liệu: preview + link tải. Tab bài: cover thumb nếu admin gắn media | ✅ (#2, #3, #19b) | — |
| 3 | **Tìm kiếm** | `/search` | **Không** trên contract hiện tại | `SearchItemDto` chỉ `title`, `subtitle`, `slug` — **không** `imageUrl` | Chỉ text + link; **không** bắt buộc ảnh. (Tùy chọn sau: avatar veteran nếu mở rộng API) | ✅ đúng contract | — |
| 4 | **Tin tức** | `/news`, `/news/:slug` | **Có** | `entityType=article` + `ArticleDto` (không field ảnh trực tiếp) | **Detail:** gallery/ảnh đầu bài. **List:** cover thumb (optional) | ✅ (#12, #14, #15, #19c) | — |
| 5 | **Sự kiện** | `/events`, `/events/:id` | **Có** | `entityType=community_event` | **Detail:** cover/header ảnh. **List:** thumb card (optional) | ✅ (#8, #13, #19d) | — |
| 6 | **Tra cứu CCB** | `/veterans`, `/veterans/:id`, `/veterans/map` | **Có** | `VeteranDto.avatarUrl` (`User.AvatarUrl`) | **List + detail:** avatar ✅. **Map:** marker (không ảnh chân dung trên pin) | ✅ (#7) | — |

**Tóm tắt nhanh**

| Có hình bắt buộc | Không bắt buộc hình |
|------------------|---------------------|
| Trang chủ (event + veteran), Cổng lịch sử (detail), Thư viện số (đặc biệt tab media), Tin tức (detail), Sự kiện (detail), Tra cứu CCB (list + detail) | **Tìm kiếm** (API không trả ảnh) |

**Thứ tự ưu tiên ảnh (đã chạy §15):** ~~Thư viện tab media (#3) → …~~ → **xong** Batch A→D.

---

## 2. Tóm tắt nhanh — gap quan trọng

### Đã xử lý (sprint §15 — 2026-06-12)

| Mức | Vấn đề | Backlog |
|-----|--------|---------|
| ~~Bug~~ | Filter **tag** `/history` (UUID vs tên tag) | ✅ #1 — `historyFilters.ts` |
| ~~Bug~~ | `LibraryPage` tab bài — không link `/news/:slug` | ✅ #2 |
| ~~Thiếu~~ | `LibraryPage` tab media — không preview/tải | ✅ #3 |
| ~~Thiếu~~ | `HistoryPage` — metadata list, pagination, filter `regionId` | ✅ #4, #5 — **list/filter chuyển `/search`**; portal timeline 2026 |
| ~~Thiếu~~ | Figure → link CCB; veteran detail avatar + `note` | ✅ #6, #7 |
| ~~Thiếu~~ | `EventsListPage` status filter + metadata card | ✅ #8 |
| ~~Thiếu~~ | `UserHome` event ảnh từ media API | ✅ #9 |
| ~~Thiếu~~ | Connections link hồ sơ; media detail pages | ✅ #10–#13 |
| ~~Polish~~ | `viewCount`, link bài↔sự kiện, `eventType`, thumb list | ✅ #14–#16, #19–#19d |

### Còn lại / cố ý

| Mức | Vấn đề | Ghi chú |
|-----|--------|---------|
| **Cố ý / static** | `/story` — i18n + `public/story/*.png`, không API | #18 ✅ Noomo journey |

---

## 3. Bảng đối chiếu theo chức năng

Ký hiệu cột **Hiển thị FE:** ✅ đủ field hợp lý · ⚠️ một phần · ❌ không · 🔒 backend ẩn / không public · 📌 static

### 3.1 Trang chủ `/` — `UserPortalHomePage` → `UserHomePage`

| Nguồn API | Endpoint | Field DTO (backend) | Hiển thị FE | Ghi chú |
|-----------|----------|---------------------|-------------|---------|
| Stats | `GET /api/veterans` (total) | `total` | ✅ count | `status=active` |
| Stats | `GET /api/community-events` | `data[]`, total | ✅ count năm hiện tại | Client filter theo `eventDate` |
| Stats | `GET /api/military-units` | list length | ✅ | |
| Stats | `GET /api/articles` + `GET /api/media` | total + length | ✅ “tư liệu số hóa” | Cộng gộp, không chi tiết |
| Sự kiện nổi bật | `GET /api/community-events?pageSize=3&status=upcoming` | `title`, `description`, `eventType`, `location`, `regionName`, `eventDate`, `currentParticipants`, `maxParticipants`, `creatorName`, `status` | ✅ | Card: organizer + `current/max` participants (polish sprint) |
| Ảnh sự kiện | `GET /api/media?entityType=&entityId=` | `fileUrl`, … | ✅ | `userHomeService` — media `community_event`; fallback tĩnh khi rỗng (#9) |
| Tiếng nói CCB | `GET /api/veterans?pageSize=3` + `GET /api/service-history/{id}` | Veteran: `fullName`, `avatarUrl`, `achievements`; SH: `unitName`, `periodName`, `startYear`, `endYear`, `note` | ✅ | Quote (achievements hoặc note đầu tiên); **tất cả** dòng SH trên card (`serviceLines`) |
| Hero / features / story band | — | — | 📌 | Copy i18n + motion; không API |

**File:** `userHomeService.ts`, `UserHomePage.tsx`, `UserHomeStatsSection.tsx`, `UserHomeVoicesSection.tsx`

---

### 3.2 Lịch sử `/history` — `HistoryPage` (cổng timeline)

**UX (redesign 2026):** Một sự kiện / mốc timeline mỗi “trang”; drawer dòng thời gian (FAB); pager `PortalEventPager` (prev/next qua **mọi** mốc 1890–1986, kể cả mốc chưa có sự kiện). Lọc period/tag/region **không** còn trên page — query legacy redirect sang `/search`.

| Nguồn API | Endpoint | Field DTO | Hiển thị FE | Ghi chú |
|-----------|----------|-----------|-------------|---------|
| Timeline events | `GET /api/historical-events/timeline` | `HistoricalEventDto` | ✅ | `useHistoryTimeline` — published, sort năm |
| Giai đoạn | `GET /api/historical-periods` | `HistoricalPeriodDto` | ✅ | Nhóm rail: `GIAI ĐOẠN {n} — {name}` |
| Mốc timeline | `historyTimeline.constants` | scaffold 1890–1986 | ✅ | Cố định UI; không mock event |
| Media sự kiện | `GET /api/media?entityType=historical_event&entityId=` | `MediaFileDto` | ✅ | `useHistoryEventMedia` — batch theo `eventId` (#5.4) |
| Cover hero | `useEntityCoverUrls` | `fileUrl` (ảnh đầu) | ✅ | Fallback khi không có ảnh trong media |
| Pager | — | — | ✅ | `PortalEventPager`; label `user_library.prev_event` / `next_event` |
| Empty mốc | — | — | ✅ | `user_history.stage_empty` |
| Empty media | — | — | ✅ | `user_history.media_section_empty` |
| Chi tiết | — | `slug` | ✅ | CTA hero → `/history/:slug` |

**Field trên portal (hero + showcase):** `title`, `overview`, `yearStart`/`yearEnd`, `periodName`, `viewCount`, media count; ảnh/video/tài liệu qua `resolveMediaUrl`.

**Chỉ trên `/history/:slug`:** `regionName`, `tags`, `historicalContext`, `keyDevelopments`, nhân vật, related.

**File:** `HistoryPage.tsx`, `HistoricalEventsTimeline.tsx`, `YearTimelineRail.tsx`, `HistoryStageHero.tsx`, `HistoryMediaShowcase.tsx`, `useHistoryTimeline.ts`, `useHistoryEventMedia.ts`, `historyTimeline.constants.ts`

**DTO backend** (`HistoricalEventDto.cs`): `PeriodId`, `PeriodName`, `RegionId`, `RegionName`, `Title`, `Slug`, `Overview`, `HistoricalContext`, `KeyDevelopments`, `YearStart`, `YearEnd`, `Status`, `ViewCount`, `Tags[]`, `CreatedAt`, `UpdatedAt`

**Tra cứu list + filter (cũ):** `HistoricalEventsList` + `historyFilters.ts` — dùng tại `/search`, không còn `HistorySearchPanel` trên `/history`.

---

### 3.3 Chi tiết lịch sử `/history/:slug` — `HistoricalEventPublicPage`

| Field DTO | Hiển thị FE | Ghi chú |
|-----------|-------------|---------|
| `title`, `overview`, `yearStart`/`yearEnd`, `periodName`, `regionName`, `tags` | ✅ | Hero + meta |
| `historicalContext`, `keyDevelopments` | ✅ | Section riêng |
| `viewCount` | ✅ | Meta hero (#14) |
| Nhân vật `GET .../historical-figures?eventId=` | `name`, `roleInEvent`, `biography` | ✅ | |
| `veteranId`, `veteranName` | ✅ | Link `/veterans/:id` (#6) |
| Media `historical_event` | ✅ | `EntityMediaGallery` hero (#11) |
| Related `GET .../related` | ✅ | |

---

### 3.4 Thư viện `/library` — `LibraryPage`

#### Tab Bài viết (`GET /api/articles?status=published`)

| Field `ArticleDto` | Hiển thị FE | Ghi chú |
|--------------------|-------------|---------|
| `title`, `content` (excerpt) | ✅ | |
| `slug` | ✅ | `Link` `/news/:slug` (#2) |
| `authorName`, `publishedAt`, `tags` | ✅ | Giống `NewsListPage` (#2) |
| `historicalEventTitle`, `communityEventTitle` | ✅ | `ArticleLinkedEntities` + `useHistoricalEventSlugs` (#17) |
| `viewCount` | — | Tab list library không hiện; news detail/list có (#14) |
| Cover media `article` | ✅ | `EntityListCover` (#19b) |

#### Tab Media (`GET /api/media`)

| Field `MediaFileDto` | Hiển thị FE | Ghi chú |
|----------------------|-------------|---------|
| `originalName`, `fileType` | ✅ | |
| `fileUrl` | ✅ | Preview ảnh + link mở/tải (#3) |
| `fileSize` | ✅ | Hiển thị khi > 0 (#3) |
| `uploaderName`, `entityType`, `entityId`, `createdAt` | ❌ | Chưa cần trên public list |

---

### 3.5 Tin tức `/news`, `/news/:slug`

| Trang | API | Coverage | Ghi chú |
|-------|-----|----------|---------|
| List | `GET /api/articles` | ✅ | Title, author, tag, date, `viewCount`, cover thumb, link ĐT1/ĐT2 (#14, #17, #19c) |
| Detail | `GET /api/articles/slug/{slug}` + related | ✅ | Media gallery, `viewCount`, link historical/community event (#12, #14, #15) |

---

### 3.6 Tìm kiếm `/search`

| API | `GET /api/search?q=` → `GlobalSearchResultDto` | Hiển thị |
|-----|-----------------------------------------------|----------|
| Groups | veterans, communityEvents, historicalEvents, articles | ✅ title + subtitle + link đúng route |
| Field `SearchItemDto` | `type`, `id`, `title`, `subtitle`, `slug` | ✅ | Không thiếu field API |

---

### 3.7 Tra cứu CCB `/veterans`, `/veterans/:id`, `/veterans/map`

#### List + filter — `VeteransListPage`

| API | `GET /api/veterans` + `VeteranSearchRequest` | Hiển thị |
|-----|---------------------------------------------|----------|
| Query | `search`, `unitId`, `regionId`, `periodId`, `status`, pagination | ✅ filter + load more |
| Card `VeteranDto` | `fullName`, `hometown`, `birthYear`, `deathYear`, `achievements`, `status`, `avatarUrl` | ⚠️ | List có avatar. **Thiếu trên card:** service history tóm tắt (chỉ ở detail) |
| `email` | 🔒 | Ẩn khi anonymous (`VeteranService.RemoveSensitiveData`) |

#### Detail — `VeteranDetailPage`

| Field | Hiển thị | Ghi chú |
|-------|---------|---------|
| `fullName`, `hometown`, `birthYear`, `deathYear`, `status`, `achievements` | ✅ | |
| `avatarUrl` | ✅ | `VeteranAvatar` header (#7) |
| Service history | `unitName`, years, `regionName`, `periodName`, `roleTitle`, `note` | ✅ | (#7) |
| Link nhân vật lịch sử (figures có `veteranId`) | — | Chiều ngược chưa có |

#### Map — `VeteransMapPage` / `GET /api/veterans/map`

| `VeteranMapDto` | Hiển thị |
|-----------------|----------|
| `fullName`, `hometown`, `status`, `regions[]` | ✅ (panel + map) |

---

### 3.8 Sự kiện cộng đồng `/events`, `/events/:id`

#### List — `EventsListPage`

| Field `CommunityEventDto` | Hiển thị | Ghi chú |
|---------------------------|----------|---------|
| `title`, `eventType`, `eventDate`, `location`, `currentParticipants` | ✅ | |
| `description` | ✅ | Excerpt rút gọn (#8) |
| `regionName`, `maxParticipants`, `creatorName` | ✅ | Trên card (#8) |
| `status` filter | ✅ | `SegmentToggle` upcoming / ongoing / completed (#8) |
| Cover media | ✅ | Thumb trên card (#19d) |

#### Detail — `EventDetailPage`

| Field | Hiển thị |
|-------|----------|
| `title`, `description`, `eventType`, `eventDate`, `location`, `regionName`, `currentParticipants`, `maxParticipants` | ✅ |
| Media `community_event` | ✅ | `EntityMediaGallery` (#13) |
| `creatorName`, `status` (badge) | ✅ | Polish sprint |
| `createdAt` | — | Chưa hiển thị |
| Đăng ký veteran | `POST` register / cancel + `GET /api/veterans/{id}/registrations` | ✅ khi role veteran |

---

### 3.9 Câu chuyện `/story` — `StoryPage` (Noomo redesign ✅ 2026-06)

| Nguồn | Hiển thị |
|-------|----------|
| i18n `story.prologue.*`, `story.rooms.*`, `story.epilogue.*` | ✅ Intro + 4 era (1911–1975) + outro CTA |
| `public/story/*.png` | ❌ Không dùng trên journey — đồ họa procedural Three.js + CSS fallback |
| WebGL journey shader | ✅ Desktop; GSAP fallback mobile + `prefers-reduced-motion` |
| Dữ liệu admin (historical events API) | ❌ Cố ý — static editorial; đào sâu qua CTA `/history`, `/veterans` |
| i18n `story.chapters.*`, reel, map (legacy) | 📌 Giữ key cho nội dung tương lai `/history`; **không** render trên `/story` |

---

### 3.10 Hub user `/user/hub` — `UserHubPage`

Chỉ điều hướng (`portalFeatures.ts`) — không fetch dữ liệu. Links khớp nav public + profile/notifications.

---

### 3.11 Sidebar user — `useUserSidebarData`

| API | Dùng cho | Ghi chú |
|-----|----------|---------|
| `GET /api/historical-periods` | Chip filter history | ✅ |
| `GET /api/tags?type=topic` | Chip filter (gán nhầm label “sự kiện”) | ✅ Filter tag đã sửa (#1); label UX vẫn “sự kiện” trên panel |
| `GET /api/historical-events/timeline` | Featured events | ✅ sort `viewCount` |

---

## 4. Veteran portal (role `veteran`)

### 4.1 Dashboard `/veteran/home` — `VeteranHomePage` + `VeteranDashboard`

| API bundle | Fields dùng | Hiển thị |
|------------|-------------|----------|
| `GET /api/veterans/me` | `VeteranDto` | ✅ profile card |
| `GET /api/auth/me` | account | ✅ |
| `GET /api/service-history/{id}` | full `ServiceHistoryDto` | ⚠️ Card có thể rút gọn — xem component |
| `GET /api/veterans/{id}/registrations` | `VeteranParticipationDto` | ✅ Calendar + upcoming; `eventType` label (#16) |
| `GET /api/veteran-connections?veteranId=` | `VeteranConnectionDto` | ✅ stats + recent |

### 4.2 Đăng ký sự kiện `/veteran/registrations`

| API | Hiển thị |
|-----|----------|
| `VeteranParticipationPanel` → `GET .../registrations` | `eventTitle`, `eventDate`, `location`, `registeredAt`, `status`, `eventType` | ✅ (#16) |

### 4.3 Kết nối `/veteran/connections` — `UserConnectionsPage`

| API | Hiển thị |
|-----|----------|
| `GET /api/veterans/me` | Gate profile |
| `GET /api/veteran-connections` | `veteran1/2Name`, avatars, `connectionType`, `status`, `createdAt` ✅ |
| Suggestions panel | `GET /api/veterans/{id}/suggestions` | ✅ |
| Create connection | `POST /api/veteran-connections` | ✅ |
| Link `/veterans/{otherId}` | ✅ (#10) |

**Lưu ý routing:** Role `user` thuần **không** có route connections; chỉ `veteran`. `list_features.md` cũ ghi `/user/connections` — đã đổi sang `/veteran/connections`.

---

## 5. Shared — Profile & Notifications

### 5.1 `/profile` — `ProfilePage`

| Block | API | Fields admin / backend | Hiển thị |
|-------|-----|------------------------|----------|
| Tài khoản | `GET/PUT /api/auth/me` | `fullName`, `email`, `avatarUrl`, `roles`, `preferredLanguage`, `preferredTheme` | ⚠️ Form: name, email, avatar. **Thiếu UI:** `preferredLanguage`, `preferredTheme` (có thể đổi ở header theme) |
| Hồ sơ CCB (veteran) | `GET /api/veterans/me`, `PUT /api/veterans/{id}` | `fullName`, `birthYear`, `deathYear`, `hometown`, `achievements`, `status` | ✅ |
| Quá trình phục vụ | `ServiceHistoryDialog` → CRUD `/api/service-history` | Đủ `ServiceHistoryDto` | ✅ trong dialog |
| Đăng ký sự kiện (profile) | Panel participation | Nếu có embed | Kiểm tra `ProfilePage` — service history dialog ✅; participation có thể chỉ ở `/veteran/registrations` |

### 5.2 `/notifications`

| API | Hiển thị |
|-----|----------|
| `GET /api/notifications`, `PUT .../read` | ✅ dropdown + page |

---

## 6. Model backend ↔ type frontend

| Entity | Backend DTO | Frontend type | Khớp? |
|--------|-------------|---------------|-------|
| Historical event | `HistoricalEventDto` | `historicalEvent.types.ts` | ✅ |
| Article | `ArticleDto` | `article.types.ts` | ✅ |
| Veteran | `VeteranDto` | `veteran.types.ts` | ✅ |
| Service history | `ServiceHistoryDto` | `serviceHistory.types.ts` | ✅ |
| Community event | `CommunityEventDto` | `communityEvent.types.ts` | ✅ |
| Historical figure | (inline trong service) | `historicalFigure.types.ts` | ✅ |
| Media | `MediaFileDto` | `media.types.ts` | ✅ |
| Connection | `VeteranConnectionDto` | `connection.types.ts` | ✅ |
| Participation | `VeteranParticipationDto` | `veteransService.ts` `VeteranParticipation` | ✅ |
| Profile user | `UserDto` / auth me | `profile.types.ts` | ✅ |

Types frontend **khớp contract**; vấn đề chính là **UI chưa bind hết field** và **một số filter/pagination sai**.

---

## 7. Backlog đề xuất (ưu tiên sau khi admin nhập liệu)

Chi tiết file + acceptance: **§15**. Map đề cương: **§16**.

### P0 — Sửa hành vi sai ✅ (2026-06-12)

| # | Hạng mục | Trạng thái |
|---|----------|------------|
| 1 | History tag filter | ✅ `historyFilters.ts` |
| 2 | Library tab bài viết | ✅ |
| 3 | Library tab media | ✅ |

### P1 — Hiển thị đủ dữ liệu admin ✅ (2026-06-12)

| # | Hạng mục | Trạng thái |
|---|----------|------------|
| 4 | History list metadata + pagination | ✅ |
| 5 | History filter `regionId` | ✅ |
| 6 | Figure → link CCB | ✅ |
| 7 | Veteran detail avatar + `note` | ✅ |
| 8 | Events list status + metadata | ✅ |
| 9 | UserHome event media | ✅ |
| 10 | Connections link profile | ✅ |
| 11–13 | Media detail (history / news / event) | ✅ `EntityMediaGallery` |

### P2 — Polish

| # | Hạng mục | Trạng thái |
|---|----------|------------|
| 14 | `viewCount` (history list + detail, news list/detail) | ✅ |
| 15 | News links ĐT1↔ĐT2 (detail) | ✅ |
| 16 | `eventType` trên registrations | ✅ |
| 17 | Link contextual trên list (news + library) | ✅ `ArticleLinkedEntities` |
| 18 | `/story` static editorial (Noomo journey) | ✅ redesign — không API |
| 19–19d | Thumb list | ✅ `useEntityCoverUrls` |

### Pattern dùng chung (§17) — đã triển khai

- Media theo entity: `fetchMediaFiles` → `EntityMediaGallery` (detail) / `useEntityCoverUrls` (list thumb).
- URL: `resolveMediaUrl()` · Avatar: `VeteranAvatar` · Tag filter: `historyFilters.eventMatchesTag`.
- Batch cover: `entityCoverService.ts` (concurrency 6).
- Batch slug historical event: `historicalEventSlugService.ts` + `useHistoricalEventSlugs`.
- Link bài ↔ sự kiện trên list: `ArticleLinkedEntities.tsx`.

---

## 8. Checklist test sau khi sửa

1. Admin: publish historical events (đủ overview, context, developments, tags, figures + veteran link), articles, media, community events, veteran + service history.
2. `npm run build` trong `CCB_WEB`.
3. API chạy `http://localhost:5062`.
4. Trình duyệt (không login): `/`, `/history`, `/library`, `/news`, `/veterans`, `/events`.
5. Login **veteran**: `/veteran/home`, đăng ký sự kiện, `/veteran/connections`, `/profile` service history.
6. Filter history: period + tag — kết quả khớp admin.
7. Library: mở bài viết và tải/xem media.

---

## 9. Media & ảnh — quy tắc bắt buộc (CCB_API)

Backend **không** có `imageUrl` / `coverUrl` trên `HistoricalEvent`, `Article`, `CommunityEvent`. Mọi ảnh nội dung đi qua **`MediaFile`** hoặc **`User.AvatarUrl`**.

### 9.1 Nguồn ảnh trực tiếp trên DTO

| Field API | Model gốc | DTO / response | EntityType media | FE bắt buộc render |
|-----------|-----------|----------------|------------------|-------------------|
| `avatarUrl` | `User.AvatarUrl` | `UserDto`, `VeteranDto`, `LoginResponse.User`, `VeteranConnectionDto.veteran1/2AvatarUrl` | `user`, `veteran` (upload) | `<img>` / `VeteranAvatar` + `resolveMediaUrl()` — **không** placeholder khi URL có giá trị |
| `fileUrl` | `MediaFile.FileUrl` | `MediaFileDto` | Gắn qua `entityType` + `entityId` | `fileType=image` → preview; `video` → player/link; `document` → link tải |

**Mapping avatar veteran** (`MappingProfile.cs`): `VeteranDto.AvatarUrl` ← `User.AvatarUrl` (không có cột avatar trên bảng `Veteran`).

### 9.2 Media gắn entity (admin MediaPicker)

| `entityType` (query / upload) | Gắn vào | API lấy ảnh cho FE |
|------------------------------|---------|-------------------|
| `historical_event` | Sự kiện lịch sử | `GET /api/media?entityType=historical_event&entityId={id}` |
| `article` | Bài viết / tin | `GET /api/media?entityType=article&entityId={id}` |
| `community_event` | Sự kiện cộng đồng | `GET /api/media?entityType=community_event&entityId={id}` |
| `user` | Tài khoản | Profile upload |
| `veteran` | Hồ sơ CCB | Hiếm — avatar thường qua `User` |

`GET /api/media` — **`AllowAnonymous`**. Không truyền query → trả **toàn bộ** file (dùng cho `/library` tab media). Upload: Cloudinary hoặc fallback `wwwroot/uploads/`.

### 9.3 Trang FE — checklist ảnh

> Map theo **menu sidebar §1.1**.

| Trang / component | Menu | Ảnh cần lấy | Trạng thái |
|-------------------|------|-------------|------------|
| `LibraryPage` tab media | Thư viện số | `MediaFileDto.fileUrl` | ✅ #3 |
| `LibraryPage` tab bài + `NewsListPage` | Thư viện / Tin tức | media `article` (cover list) | ✅ #19b/c |
| `VeteranDetailPage` | Tra cứu CCB | `avatarUrl` | ✅ #7 |
| `VeteransListGrid` | Tra cứu CCB | `avatarUrl` | ✅ |
| `HistoricalEventPublicPage` | Cổng lịch sử | media `historical_event` | ✅ #11 |
| `HistoryPage` list cards | Cổng lịch sử | media thumb (optional) | ✅ #19 |
| `NewsArticlePage` | Tin tức | media `article` | ✅ #12 |
| `EventDetailPage` | Sự kiện | media `community_event` | ✅ #13 |
| `EventsListPage` | Sự kiện | media thumb (optional) | ✅ #19d |
| `UserHome` event cards | Trang chủ | media `community_event` | ✅ #9 |
| `UserHomeVoicesSection` | Trang chủ | `avatarUrl` | ✅ |
| `SearchPage` | Tìm kiếm | — (không API ảnh) | ✅ N/A |
| `UserConnectionsList` | (veteran portal) | `veteran1/2AvatarUrl` | ✅ |
| `ProfilePage` | Profile | `avatarUrl` | ✅ |

**Quy tắc implement:** luôn `resolveMediaUrl(url)`; `loading="lazy"`; fallback illustration chỉ khi **không** có media API và **không** có `avatarUrl`.

---

## 10. Endpoint user-facing + phân quyền

Ký hiệu: 🌐 `AllowAnonymous` · 🔐 `Authorize` · 👤 `veteran` · 🛡 `admin`

| Method | Route | Auth | Service / ghi chú |
|--------|-------|------|-------------------|
| GET | `/api/historical-events` | 🌐 | Filter: `page`, `pageSize`, `search`, `periodId`, `regionId`, `status` — **không** `tagId` |
| GET | `/api/historical-events/slug/{slug}` | 🌐 | Tăng `viewCount` |
| GET | `/api/historical-events/{id}` | 🌐 | Tăng `viewCount` |
| GET | `/api/historical-events/timeline` | 🌐 | `periodId?`; chỉ `published` |
| GET | `/api/historical-events/{id}/related` | 🌐 | Cùng tag |
| GET | `/api/historical-events/{id}/figures` | 🌐 | `HistoricalFigureDto[]` |
| GET | `/api/articles` | 🌐 | Filter: `tagId`, `historicalEventId`, `status`, `search` |
| GET | `/api/articles/slug/{slug}` | 🌐 | Tăng `viewCount` |
| GET | `/api/articles/{id}/related` | 🌐 | |
| GET | `/api/community-events` | 🌐 | Filter: `type`, `status`, `regionId` |
| GET | `/api/community-events/{id}` | 🌐 | |
| POST | `/api/community-events/{id}/register` | 🔐 | Cần veteran profile; admin có thể `veteranId` body |
| DELETE | `/api/community-events/{id}/register` | 🔐 | Hủy đăng ký |
| GET | `/api/veterans` | 🌐 | `VeteranSearchRequest`: `unitId`, `regionId`, `periodId`, `status`, `search` |
| GET | `/api/veterans/{id}` | 🌐 | Anonymous: `email` null |
| GET | `/api/veterans/map` | 🌐 | `VeteranMapDto[]` |
| GET | `/api/veterans/me` | 🔐 | Veteran của session |
| GET | `/api/veterans/{id}/service-history` | 🌐 | Trùng `/api/service-history/{id}` |
| GET | `/api/veterans/{id}/registrations` | 🔐 | Chỉ owner hoặc 🛡 |
| GET | `/api/veterans/{id}/suggestions` | 🔐 | Gợi ý kết nối |
| GET | `/api/service-history/{veteranId}` | 🌐 | |
| POST/PUT/DELETE | `/api/service-history` | 🔐 👤/🛡 | CRUD self hoặc admin |
| GET | `/api/veteran-connections` | 🔐 | `veteranId?`, `status?` |
| POST | `/api/veteran-connections` | 🔐 | Non-admin chỉ initiate từ profile mình |
| PUT | `/api/veteran-connections/{id}/status` | 🔐 | Recipient (`veteranId2`) hoặc 🛡 |
| DELETE | `/api/veteran-connections/{id}` | 🔐 | Một trong hai veteran hoặc 🛡 |
| GET | `/api/media` | 🌐 | `entityType?`, `entityId?` |
| POST | `/api/media/upload` | 🔐 | |
| GET | `/api/search` | 🌐 | `q`, `limitPerType` |
| GET | `/api/tags` | 🌐 | `type?` (`topic`, …) |
| GET | `/api/historical-periods` | 🌐 | Trả model `HistoricalPeriod` |
| GET | `/api/regions` | 🌐 | Trả model `Region` (+ `Children`) |
| GET | `/api/military-units` | 🌐 | Trả model `MilitaryUnit` |
| GET/PUT | `/api/auth/me` | 🔐 | `UserDto` |
| GET | `/api/notifications` | 🔐 | Top 50 |
| PUT | `/api/notifications/{id}/read` | 🔐 | Chỉ notification của user |

**Admin-only (không user portal):** CRUD historical figures controller, event registrations list admin, dashboard, users, audit, …

---

## 11. Bảng field — Model EF → DTO → Type FE

### 11.1 `HistoricalEvent` → `HistoricalEventDto`

| Field model | Field DTO | Type FE (`historicalEvent.types.ts`) | Ghi chú logic |
|-------------|-----------|--------------------------------------|---------------|
| `PeriodId` | `periodId` | `periodId?` | Filter API ✅ |
| `Period.Name` | `periodName` | `periodName?` | Map navigation |
| `RegionId` | `regionId` | `regionId?` | Filter API ✅; FE history list ❌ |
| `Region.Name` | `regionName` | `regionName?` | |
| `Title` | `title` | `title` | |
| `Slug` | `slug` | `slug` | |
| `Overview` | `overview` | `overview?` | |
| `HistoricalContext` | `historicalContext` | `historicalContext?` | Detail only |
| `KeyDevelopments` | `keyDevelopments` | `keyDevelopments?` | Detail only |
| `YearStart` / `YearEnd` | `yearStart` / `yearEnd` | `number` / `number?` | |
| `Status` | `status` | `draft` \| `published` | Public chỉ `published` |
| `ViewCount` | `viewCount` | `number` | Tăng khi get by id/slug |
| `HistoricalEventTags→Tag.Name` | `tags: string[]` | `string[]` | **Tên**, không UUID — filter tag FE phải map `tagId→name` |
| `CreatedAt` / `UpdatedAt` | timestamps | ✅ | |
| — | — | — | **Không** field ảnh — dùng `MediaFile` `entityType=historical_event` |

### 11.2 `HistoricalFigure` → `HistoricalFigureDto`

| Field model | Field DTO | Type FE | Ghi chú |
|-------------|-----------|---------|---------|
| `Id` | `id` | ✅ | |
| `HistoricalEventId` | `historicalEventId` | ✅ | |
| `HistoricalEvent.Title` | `eventTitle` | ✅ | Admin list |
| `VeteranId` | `veteranId` | ✅ | **FE public:** link `/veterans/{id}` |
| `Veteran.FullName` | `veteranName` | ✅ | |
| `Name` | `name` | ✅ | |
| `Biography` | `biography` | ✅ | |
| `RoleInEvent` | `roleInEvent` | ✅ | |
| `CreatedAt` | `createdAt` | ✅ | |

### 11.3 `Article` → `ArticleDto`

| Field model | Field DTO | Type FE | Ghi chú |
|-------------|-----------|---------|---------|
| `AuthorId` / `Author.FullName` | `authorId`, `authorName` | ✅ | |
| `Title`, `Slug`, `Content` | ✅ | ✅ | |
| `HistoricalEventId` / title | `historicalEventId`, `historicalEventTitle` | ✅ | Link slug trên detail (#15) + list (#17) |
| `CommunityEventId` / title | `communityEventId`, `communityEventTitle` | ✅ | FE detail ❌ |
| `Status` | `status` | `draft` \| `published` \| `archived` | |
| `ViewCount` | `viewCount` | ✅ | Tăng khi get slug/id |
| `PublishedAt` | `publishedAt` | ✅ | |
| `ArticleTags→Name` | `tags[]` | ✅ | API filter `tagId` ✅ (articles only) |
| — | — | — | Ảnh: `MediaFile` `entityType=article` |

### 11.4 `Veteran` + `User` → `VeteranDto`

| Field model | Field DTO | Type FE | Ghi chú |
|-------------|-----------|---------|---------|
| `Veteran.Id` | `id` | ✅ | |
| `UserId` | `userId` | ✅ | |
| `FullName` | `fullName` | ✅ | Ưu tiên `User.FullName` khi có User |
| `BirthYear`, `DeathYear` | ✅ | ✅ | |
| `Hometown`, `Achievements` | ✅ | ✅ | |
| `Status` | `status` | `active` \| `deceased` \| `unknown` | |
| `User.AvatarUrl` | `avatarUrl` | ✅ | **Bắt buộc hiện ảnh** ở list + detail |
| `User.Email` | `email` | ✅ | `null` nếu anonymous |
| `CreatedAt` / `UpdatedAt` | ✅ | ✅ | |
| Search | — | — | Query users role `veteran`; filter unit/region/period qua `ServiceHistories` |

### 11.5 `ServiceHistory` → `ServiceHistoryDto`

| Field | DTO | FE | Ghi chú |
|-------|-----|-----|---------|
| `VeteranId` | ✅ | ✅ | |
| `UnitId` / `Unit.Name` | `unitId`, `unitName` | ✅ | |
| `RegionId` / `Region.Name` | `regionId`, `regionName` | ✅ | |
| `PeriodId` / `Period.Name` | `periodId`, `periodName` | ✅ | |
| `StartYear`, `EndYear` | ✅ | ✅ | |
| `RoleTitle` | ✅ | ✅ | Detail ✅ |
| `Note` | ✅ | ✅ | **VeteranDetailPage ❌** |

### 11.6 `CommunityEvent` → `CommunityEventDto`

| Field | DTO | FE | Ghi chú |
|-------|-----|-----|---------|
| `CreatedBy` / `Creator.FullName` | `createdBy`, `creatorName` | ✅ / ❌ list | |
| `Title`, `Description` | ✅ | list ❌ desc | |
| `EventType` | `meeting` \| `commemoration` \| `conference` \| `social` | ✅ | |
| `Location`, `RegionId`, `Region.Name` | `location`, `regionId`, `regionName` | partial | |
| `EventDate` | ✅ | ✅ | |
| `MaxParticipants` | ✅ | detail ✅, list ❌ | |
| `EventRegistrations` count | `currentParticipants` | ✅ | Đếm `status != cancelled` |
| `Status` | `upcoming` \| `ongoing` \| `completed` \| `cancelled` | list chỉ upcoming | |
| — | — | — | Ảnh: `MediaFile` `entityType=community_event` |

### 11.7 `EventRegistration` → DTOs

**`EventRegistrationDto`** (admin): `id`, `eventId`, `eventTitle`, `veteranId`, `veteranName`, `status`, `registeredAt`.

**`VeteranParticipationDto`** (veteran UI): `id`, `eventId`, `eventTitle`, `eventType`, `eventDate`, `location`, `status`, `registeredAt`.

| `status` | Ý nghĩa |
|----------|---------|
| `registered` | Đã đăng ký |
| `attended` | Đã tham dự |
| `cancelled` | Đã hủy |

### 11.8 `VeteranConnection` → `VeteranConnectionDto`

| Field | DTO | FE |
|-------|-----|-----|
| `VeteranId1/2` | ✅ | ✅ |
| `Veteran1/2.FullName` | `veteran1Name`, `veteran2Name` | ✅ |
| `Veteran1/2.User.AvatarUrl` | `veteran1AvatarUrl`, `veteran2AvatarUrl` | ✅ |
| `ConnectionType` | `unit` \| `region` \| `period` | ✅ |
| `Status` | `pending` \| `accepted` \| `rejected` | ✅ |
| `CreatedAt` | ✅ | ✅ |

**Gợi ý (`GetSuggestionsAsync`):** overlap `ServiceHistory` unit/region/period; loại đã có connection; top 10.

### 11.9 `User` → `UserDto` / `UpdateUserRequest`

| Field model | `UserDto` / profile | FE `ProfilePage` |
|-------------|---------------------|------------------|
| `FullName`, `Email` | ✅ | ✅ |
| `AvatarUrl` | ✅ | ✅ upload |
| `PreferredLanguage`, `PreferredTheme` | ✅ | ❌ UI (theme header) |
| `NationalId`, `Phone` | ✅ DTO | ❌ không form user |
| `Roles` | ✅ | badge |
| `IsActive`, `MustChangePassword`, `VerificationStatus` | ✅ | partial |

### 11.10 `MediaFile` → `MediaFileDto`

| Field | Type | FE bắt buộc |
|-------|------|-------------|
| `Id` | Guid | key list |
| `UploadedBy` / `Uploader.FullName` | `uploadedBy`, `uploaderName` | meta optional |
| `FileUrl` | string | **render** — `resolveMediaUrl` |
| `FileType` | `image` \| `video` \| `document` | icon + viewer |
| `OriginalName` | string | label |
| `FileSize` | long | meta optional |
| `EntityType`, `EntityId` | string?, Guid? | filter / debug |
| `CreatedAt` | DateTime | meta optional |

### 11.11 `Notification` → `NotificationDto`

| Field | Values / ghi chú |
|-------|------------------|
| `Type` | `event_registration`, `connection_request`, `connection_update`, `general` |
| `Title`, `Content` | Fallback EN từ backend — FE nên i18n nếu mở rộng |
| `IsRead`, `CreatedAt` | ✅ FE |

### 11.12 Search → `GlobalSearchResultDto` / `SearchItemDto`

| Group | `SearchItemDto` fields | Subtitle nguồn |
|-------|------------------------|----------------|
| `veterans` | `type`, `id`, `title`, `subtitle` | `hometown` |
| `communityEvents` | + no slug | `location` |
| `historicalEvents` | + `slug` | `overview` |
| `articles` | + `slug` | — |

Veteran search: chỉ `status=active`. Historical: chỉ `published`. Articles: chỉ `published`.

### 11.13 Catalog — trả **EF model** (không DTO riêng)

**`HistoricalPeriod`:** `id`, `name`, `yearStart`, `yearEnd`, `description`

**`Region`:** `id`, `name`, `type` (`province` \| `district` \| `battlefield`), `coordinates`, `parentId`, `children[]`

**`MilitaryUnit`:** `id`, `name`, `code`, `description`, `regionId`, `createdAt`

**`Tag` → `TagDto`:** `id`, `name`, `type` (`period` \| `topic` \| `location`), `slug`

FE types: `historicalPeriod.types.ts`, `region.types.ts`, `militaryUnit.types.ts`, `tag.types.ts`.

### 11.14 `VeteranMapDto` / `VeteranRegionDto`

| Field | Nguồn |
|-------|--------|
| `id`, `fullName`, `hometown`, `status` | Veteran |
| `regions[]` | `regionId`, `regionName`, `coordinates` từ `ServiceHistory.Region` (có coordinates) |

---

## 12. Logic nghiệp vụ backend (ảnh hưởng FE)

| # | Logic | File / service | Hành vi FE đúng |
|---|--------|----------------|-----------------|
| L1 | Historical event `tags[]` là **tên** tag | `MappingProfile` | Filter chip: map `TagDto.id` → `TagDto.name` rồi filter; hoặc thêm `tagId` query backend |
| L2 | Historical events **không** filter `tagId` trên API | `HistoricalEventService.GetAllAsync` | Không gửi UUID vào so sánh tên |
| L3 | Articles **có** filter `tagId` | `ArticleService` | News/library có thể dùng đúng UUID |
| L4 | `viewCount++` | History + article get by slug/id | Optional hiển thị; không cache stale |
| L5 | Veteran `email` ẩn anonymous | `VeteranService.RemoveSensitiveData` | Không expect email public |
| L6 | Đăng ký sự kiện | `CommunityEventService.RegisterAsync` | Cần `Veterans` row `UserId`; check `maxParticipants`; trùng → lỗi |
| L7 | Participation / suggestions auth | `VeteransController` | Chỉ owner veteran id (hoặc admin) |
| L8 | Connection create | `VeteranConnectionService` | Non-admin: `veteranId1` = profile mình; notify `veteranId2` |
| L9 | Connection accept/reject | Chỉ `veteranId2` hoặc admin | UI incoming vs outgoing |
| L10 | Related events | Shared `HistoricalEventTags` | |
| L11 | Related articles | `ArticleRepository.GetRelatedAsync` | |
| L12 | Media list không filter | `MediaRepository.GetByEntityAsync` | `/library` load all — filter `fileType` client |
| L13 | Avatar veteran từ User | `MappingProfile` | Cập nhật avatar = upload user + `PUT /api/auth/me` |
| L14 | Veteran list từ Users | `VeteranRepository.SearchAsync` | Chỉ user role `veteran` |

---

## 13. Enum / status — tham chiếu nhanh

```
HistoricalEvent.status     draft | published
Article.status               draft | published | archived
Veteran.status               active | deceased | unknown
CommunityEvent.status        upcoming | ongoing | completed | cancelled
CommunityEvent.eventType     meeting | commemoration | conference | social
EventRegistration.status     registered | attended | cancelled
VeteranConnection.status     pending | accepted | rejected
VeteranConnection.type       unit | region | period
MediaFile.fileType           image | video | document
Tag.type                     period | topic | location
Region.type                  province | district | battlefield
Notification.type            event_registration | connection_request | connection_update | general
```

---

## 14. File code chính

| Chức năng | File |
|-----------|------|
| Home data | `CCB_WEB/src/features/user/home/userHomeService.ts`, `UserHomePage.tsx` |
| History portal timeline | `CCB_WEB/src/features/user/history/HistoryPage.tsx`, `HistoricalEventsTimeline.tsx`, `useHistoryEventMedia.ts` |
| Library | `CCB_WEB/src/features/user/library/LibraryPage.tsx` |
| Sidebar data | `CCB_WEB/src/features/user/_shared/shell/userSidebarService.ts`, `useUserSidebarData.ts` |
| Public history detail | `CCB_WEB/src/features/public/history/HistoricalEventPublicPage.tsx` |
| Veterans | `CCB_WEB/src/features/public/veterans/*` |
| Events | `CCB_WEB/src/features/public/events/EventsListPage.tsx`, `EventDetailPage.tsx` |
| News | `CCB_WEB/src/features/public/news/NewsListPage.tsx`, `NewsArticlePage.tsx` |
| Veteran dashboard | `CCB_WEB/src/features/veteran/home/*` |
| Connections | `CCB_WEB/src/features/user/connections/UserConnectionsList.tsx` |
| Participation | `CCB_WEB/src/features/user/veteran/VeteranParticipationPanel.tsx` |
| Profile | `CCB_WEB/src/shared/profile/ProfilePage.tsx` |
| Media service | `shared/media/mediaService.ts`, `EntityMediaGallery.tsx`, `entityCoverService.ts`, `useEntityCoverUrls.ts`, `EntityListCover.tsx` |
| History filter | `features/user/history/historyFilters.ts` |
| Event type label | `shared/media/eventTypeLabel.ts` |
| Media URL | `lib/mediaUrl.ts` |
| Routes | `CCB_WEB/src/App.tsx` |
| i18n | `CCB_WEB/src/i18n/vi.json`, `en.json` |

---

## 15. Implementation sheet

Path gốc: `CCB_WEB/src/`. **Hoàn tất:** 2026-06-12 · `npm run build` pass · Batch A→D.

> **Quy ước:** Cập nhật cột **✓** + §2/§3/§9.3/§16 **sau mỗi batch** merge (không chỉ khi hết sprint).

### P0 ✅

| ✓ | # | File sửa | Ghi chú |
|---|---|----------|---------|
| ✅ | 1 | `HistoryPage.tsx`, `historyFilters.ts` | `eventMatchesTag` |
| ✅ | 1b | — | Helper tách file, không duplicate tags |
| ✅ | 2 | `LibraryPage.tsx` | Link `/news/:slug` + meta |
| ✅ | 3 | `LibraryPage.tsx` | Preview / link media |

### P1 ✅

| ✓ | # | File sửa |
|---|---|----------|
| ✅ | 4 | `HistoryPage.tsx` |
| ✅ | 5 | `HistorySearchPanel.tsx`, `HistoryPage.tsx` |
| ✅ | 6 | `HistoricalEventPublicPage.tsx` |
| ✅ | 7 | `VeteranDetailPage.tsx` |
| ✅ | 8 | `EventsListPage.tsx` |
| ✅ | 9 | `userHomeService.ts` |
| ✅ | 10 | `UserConnectionsList.tsx` |
| ✅ | 11 | `HistoricalEventPublicPage.tsx` + `EntityMediaGallery` |
| ✅ | 12 | `NewsArticlePage.tsx` |
| ✅ | 13 | `EventDetailPage.tsx` |

### P2

| ✓ | # | File sửa | Ghi chú |
|---|---|----------|---------|
| ✅ | 14 | `HistoricalEventPublicPage`, `NewsListPage`, `NewsArticlePage`, `HistoryPage` | |
| ✅ | 15 | `NewsArticlePage.tsx` | Fetch slug historical event |
| ✅ | 16 | `VeteranParticipationPanel`, `VeteranDashboardUpcomingEventsCard` | `eventTypeLabel.ts` |
| ✅ | 17 | `NewsListPage`, `LibraryPage`, `ArticleLinkedEntities` | `useHistoricalEventSlugs` |
| ⏸ | 18 | `story/*` | Ngoài sprint |
| ✅ | 19 | `HistoryPage.tsx` | `useEntityCoverUrls` |
| ✅ | 19b | `LibraryPage.tsx` | |
| ✅ | 19c | `NewsListPage.tsx` | |
| ✅ | 19d | `EventsListPage.tsx` | |

**Hiệu năng #19*:** `entityCoverService` — batch 6 request song song.

### i18n đã thêm (sprint)

| Key | ✓ |
|-----|---|
| `user_library.open_article`, `download_file`, `view_media` | ✅ |
| `public.history.view_count`, `view_veteran_profile` | ✅ |
| `public.news.view_count`, `linked_community_event` | ✅ |
| `user_history.load_more`, `filter_region` | ✅ |
| `public.events.status_filter_label` | ✅ |
| `user_home.events.participants_with_max`, `organizer` | ✅ |
| `public.events.organizer` | ✅ |

### Polish bổ sung (sau Batch D)

| Hạng mục | File | ✓ |
|----------|------|---|
| UserHome `maxParticipants`, `creatorName` | `userHomeService`, `UserHomePaintingFlow` | ✅ |
| Event detail `status` badge + `creatorName` | `EventDetailPage` | ✅ |
| `viewCount` history portal | `HistoryStageHero` | ✅ |
| Link contextual list (#17) | `ArticleLinkedEntities`, `NewsListPage`, `LibraryPage` | ✅ |
| Voices — nhiều dòng service history | `userHomeService`, `UserHomeVoicesSection` | ✅ |

### Thứ tự batch (đã chạy)

```
Batch A: #1 → #2 → #3          ✅
Batch B: #6, #7, #10, #11–#13   ✅
Batch C: #4, #5, #8, #9         ✅
Batch D: #14–#16, #17, #18, #19–#19d ✅
Polish: UserHome + EventDetail + history viewCount ✅
```

---

## 16. Đối chiếu `doc/chuyende.txt`

| Đề cương | Mục | Backend + admin | FE user (sau sprint) | Backlog §15 |
|----------|-----|-----------------|----------------------|-------------|
| **ĐT1** | Quản lý CCB (họ tên, đơn vị, thời gian, chiến trường, thành tích) | ✅ | ✅ | #7 ✅ |
| **ĐT1** | Tra cứu đơn vị / địa phương / giai đoạn | ✅ | ✅ `/veterans` | — |
| **ĐT1** | Kết nối + gợi ý | ✅ | ✅ `/veteran/connections` | #10 ✅ |
| **ĐT1** | Sự kiện + đăng ký + theo dõi | ✅ | ✅ | #8, #16 ✅ |
| **ĐT1** | Bản đồ CCB | ✅ | ✅ `/veterans/map` | — |
| **ĐT1** | Hình ảnh hoạt động cộng đồng (§4 ĐT1) | ✅ `MediaFile` | ✅ | #9, #13 ✅ |
| **ĐT2** | Landing: overview, bối cảnh, diễn biến | ✅ | ✅ `/history/:slug` | — |
| **ĐT2** | Nhân vật tiêu biểu | ✅ | ✅ link CCB | #6 ✅ |
| **ĐT2** | Hình ảnh & tư liệu minh họa | ✅ media API | ✅ | #3, #11, #12 ✅ |
| **ĐT2** | Thư viện ảnh/video/tài liệu | ✅ | ✅ | #3 ✅ |
| **ĐT2** | Tìm kiếm / timeline / tag | ✅ | ✅ | #1, #4, #5 ✅ |
| **ĐT2** | Liên kết CCB ↔ lịch sử | ✅ `veteranId` figure | ✅ | #6 ✅ |
| **ĐT2** | Liên kết bài ↔ sự kiện ĐT1/ĐT2 | ✅ FK articles | ✅ detail + list (#15, #17) | |
| **ĐT2** | Lượt xem | ✅ `viewCount` | ✅ history + news | #14 ✅ |
| **ĐT2** | Đa ngôn ngữ `[ ]` đề cương | i18n partial | ⚠️ landing/home | Ngoài sheet (R1) |
| **ĐT2** | `/story` narrative | — | ✅ static Noomo | #18 ✅ |
| **Shared** | Auth, profile, notification, upload | ✅ | ✅ | — |
| **Sidebar §1.1** | Thư viện / Lịch sử / Tin / Sự kiện / CCB — có hình | media + avatar | ✅ | #3–#13, #19* ✅ |
| **Sidebar §1.1** | Tìm kiếm — không ảnh API | — | ✅ text only | — |

**Giải thích `[x]` đề cương:** tick = **hệ thống làm được** (API/admin); cột **FE user** = **người dùng cuối thấy đủ** sau khi chạy §15.

---

## 17. Pattern code — media & avatar (copy-paste hướng)

```ts
// Detail — gallery
import { EntityMediaGallery } from "@/shared/media/EntityMediaGallery";
<EntityMediaGallery files={mediaFiles} variant="hero" />
```

```ts
// List — cover thumb (batch, concurrency 6)
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { EntityListCover } from "@/shared/media/EntityListCover";

const covers = useEntityCoverUrls("article", articleIds);
<EntityListCover coverUrl={covers[article.id]} fallbackIcon={FileText} />
```

```ts
// History tag filter — features/user/history/historyFilters.ts
import { eventMatchesTag } from "@/features/user/history/historyFilters";
```

```tsx
// Avatar veteran
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
```

```tsx
// List — link bài ↔ sự kiện lịch sử / cộng đồng
import { ArticleLinkedEntities } from "@/features/public/news/ArticleLinkedEntities";
import { useHistoricalEventSlugs } from "@/shared/historical-events/useHistoricalEventSlugs";

const slugs = useHistoricalEventSlugs(historicalEventIds);
<ArticleLinkedEntities article={article} historicalEventSlug={slugs[article.historicalEventId ?? ""]} t={t} />
```

---

## 18. Kết luận — User FE hiển thị đủ chưa?

**Đủ contract API** cho mọi route user shell + veteran portal. `/story` là static editorial (Noomo journey) — cố ý không API.

| Route / chức năng | FE hiển thị field API | Ghi chú |
|-------------------|----------------------|---------|
| `/` Trang chủ | ✅ | Stats, event cards, voices, media event |
| `/history`, `/history/:slug` | ✅ | List + detail + figures + related + gallery |
| `/library` | ✅ | Tab bài + tab media; `viewCount` tab bài không hiện (chấp nhận) |
| `/news`, `/news/:slug` | ✅ | Cover, gallery, link ĐT1/ĐT2 |
| `/search` | ✅ | Chỉ text — API không có `imageUrl` |
| `/veterans`, detail, map | ⚠️✅ | List thiếu SH tóm tắt trên card; avatar chỉ khi veteran có `User.AvatarUrl` |
| `/events`, detail | ✅ | Status, organizer, media, đăng ký veteran |
| `/story` | ✅ | Noomo journey — i18n + era photos; CTA → `/history`, `/veterans` |
| `/user/hub` | 📌 | Chỉ điều hướng |
| `/veteran/*` | ✅ | Dashboard, registrations, connections |
| `/profile`, `/notifications` | ✅ | Cross-role |

**Trước enrichment:** seed có entity nhưng **0 `MediaFile`**, nhiều `HistoricalEvent` thiếu `periodId`/`regionId` → UI trông “trống” dù code đúng.

**Sau enrichment (2026-06-12):** xem §19.

---

## 19. Demo seed enrichment (dev)

Chạy **mỗi lần API start** (Development) — `DbSeeder.EnsureDemoEnrichmentAsync` trong `Program.cs`:

| Việc | Chi tiết |
|------|----------|
| Copy ảnh | `CCB_WEB/public/user-home/*.{jpg,png}` → `CCB_API/wwwroot/uploads/user-home/` (bỏ `drum-pattern`, `military-panels`) |
| Media gắn entity | Mỗi `historical_event`, `community_event`, `article` (published): 1 cover — xoay vòng ảnh theo thứ tự tên file |
| Thư viện số | +3 `MediaFile` standalone (tab media) |
| Avatar user seed | `admin@`, `veteran@`, `user@` — `AvatarUrl` `/uploads/user-home/...` nếu đang null |
| Metadata lịch sử | Gán `periodId` + `regionId` theo `slug` nếu null |
| Bài draft | Publish mọi article `draft` có `historicalEventId` |

**Idempotent:** bỏ qua tạo media nếu DB đã có bản ghi `FileUrl` chứa `/uploads/user-home/`. Metadata + publish draft vẫn chạy.

**DB cũ:** restart `dotnet run` CCB_API — không cần drop DB.

**Fresh seed:** `demo_data.json` đã có `periodId`/`regionId` đủ 5 sự kiện; bài #5 `published`.

---

## 20. Phạm vi không làm trong sprint này

| Hạng mục | Lý do |
|----------|--------|
| `/story` feed API | Static by design — `chuyende` không bắt buộc thay bằng CMS |
| Backend `tagId` filter historical events | Chỉ khi client filter không đủ performance |
| `mức độ tương tác` đề cương `[ ]` | Chưa có API metric |
| Notification email | Đề cương `[ ]` — in-app đã có |
| Responsive polish toàn site | Đề cương `[ ]` — từng page khi sửa |
| i18n landing hero đầy đủ (R1) | `list_features.md` backlog riêng |

---

*Cập nhật file này khi sửa gap FE, đổi DTO `CCB_API`, hoặc thêm endpoint user-facing. Đồng bộ `RULES_FRONTEND.md` §5.5. **Bắt buộc:** sau mỗi batch implement → tick §15, cập nhật §2/§3/§9.3/§16/§18–§19.*

# CCB_system — Cấu trúc thư mục & hướng dẫn AI

Tài liệu **bắt buộc** khi làm việc trên repo này. Mô tả workspace, giải thích **từng vùng / loại file**, và checklist để AI/dev **sinh file đúng chỗ**.

---

## Cho AI agent — đọc trước khi code

Cursor **tự áp dụng** `.cursor/rules/CCB-frontend.mdc` và `.cursor/rules/CCB-backend.mdc` (`alwaysApply`). **Vẫn phải đọc file này** (`doc/folder_structure.md`) để biết **đặt file ở đâu**.

| Thứ tự đọc | File | Nội dung |
|------------|------|----------|
| 1 | **`doc/folder_structure.md`** (file này) | Cây thư mục, vai trò từng loại file, checklist tạo module mới |
| 2 | `doc/PROJECT_SPEC.md` | Đặc tả nghiệp vụ: schema, API, routing mục tiêu, feature ĐT1/ĐT2 |
| 3 | `.cursor/rules/CCB-frontend.mdc` | TypeScript, React, CRUD, toast, theme, test |
| 4 | `.cursor/rules/CCB-backend.mdc` | ApiResponse, `messageKey`, validation, exception |

**Không** tạo file theo cấu trúc cũ (`src/pages/`, `src/hooks/`, `src/services/` gốc, `src/components/`). Repo **đã migrate** sang `features/<role>/<feature>/`.

**Quy tắc shared (nhớ nhanh):** component UI dùng bởi **≥ 2 page** → `shared`; **1 page** → trong feature (`.../components/` nếu chỉ là UI phụ).

---

## Tổng quan workspace

| Path | Vai trò |
|------|---------|
| `CCB_API/` | ASP.NET Core API |
| `CCB_WEB/` | React 19 + Vite + shadcn |
| `README.md` | Cài đặt, chạy hệ thống |
| `doc/` | Tài liệu dự án (spec, rules, checklist) — xem mục **doc/** bên dưới |
| `doc/folder_structure.md` | Kiến trúc thư mục code (file này) |
| `doc/PROJECT_SPEC.md` | Đặc tả dự án: schema, API, feature, routing mục tiêu |
| `tools/` | Công cụ dev ngoài runtime API — xem mục **tools/** bên dưới |
| `tests/` | Kiểm thử xuyên hệ thống (API HTTP, E2E FE→BE) — xem mục **tests/** bên dưới |

---

# doc/

Tài liệu **dùng chung** cho backend + frontend + AI agent. **Không** nằm trong `CCB_API/` hay `CCB_WEB/`.

```
doc/
├── folder_structure.md          # Cấu trúc thư mục code (file này)
├── PROJECT_SPEC.md              # Đặc tả nghiệp vụ, schema, API, routing mục tiêu
├── chuyende.txt                 # Đề cương đồ án (tham chiếu)
├── veteran_import_and_auth_spec.md   # Spec import CCB + đăng nhập/đăng ký CCCD
└── archive/                     # Doc lịch sử — KHÔNG đọc mặc định
    └── story_noomo_redesign.md  # Roadmap redesign trang /story
```

> Quy chuẩn code (syntax, CRUD, i18n, theme, skill) **không** nằm trong `doc/` — đã gộp hết vào `.cursor/rules/` (xem bảng dưới).

| File / folder | Vai trò |
|---------------|---------|
| `PROJECT_SPEC.md` | Spec ĐT1/ĐT2: tech stack, schema 22 bảng, endpoints, routing mục tiêu |
| `chuyende.txt` | Đề cương đồ án (tham chiếu, không phải rule) |
| `.cursor/rules/CCB-backend.mdc` | Quy chuẩn API: ApiResponse, `messageKey`, validation, exception, i18n/theme — gộp đủ, không doc rời |
| `.cursor/rules/CCB-frontend.mdc` | Quy chuẩn React, CRUD admin, toast, theme, test, hiển thị field/media user |
| `.cursor/rules/CCB-agent-skills.mdc` | Skill UI/design — nguồn skill duy nhất |
| `veteran_import_and_auth_spec.md` | Spec import CCB + đăng nhập/đăng ký CCCD, đổi mật khẩu lần đầu |
| `archive/story_noomo_redesign.md` | Roadmap redesign trang `/story` (lịch sử, không đọc mặc định) |

---

# tools/

Công cụ **dev-only** — không chạy lúc API/WEB production. Tách khỏi `CCB_API/` để runtime project gọn.

```
tools/
├── reports/                     # Script + output phục vụ báo cáo/đồ án, không liên quan runtime app
│   ├── generate_bao_cao_tuan.py
│   ├── update_baocao_wewin.py
│   ├── update_phieu_docx.py
│   ├── create_phieu_dt2_docx.py
│   ├── inspect_docx.py
│   └── *.txt                    # output kiểm tra / verify docx
└── seeds/                       # Tool import/export dữ liệu seed cho backend
    ├── SeedExporter/
    ├── ApplyCatalogSeed/
    ├── ApplyHistoricalPeriodsSeed/
    ├── ImportCatalogSeed.ps1
    └── ImportHistoricalPeriodsSeed.ps1
```

| File / folder | Vai trò |
|------|---------|
| `reports/` | Công cụ dev-only phục vụ sinh/cập nhật/kiểm tra file báo cáo `.docx`, phiếu tiến độ, output verify |
| `seeds/SeedExporter/Program.cs` | Export dữ liệu từ PostgreSQL → ghi `CCB_API/Data/Seed/demo_data.json` |
| `seeds/SeedExporter/SeedExporter.csproj` | Console app .NET, dùng Npgsql + đọc `appsettings.Development.json` |
| `seeds/ImportCatalogSeed.ps1` | Import danh mục vùng miền/đơn vị từ workbook vào `demo_data.json`, có thể apply DB |
| `seeds/ImportHistoricalPeriodsSeed.ps1` | Import giai đoạn lịch sử từ workbook vào `demo_data.json`, có thể apply DB |

### Luồng seed demo data

```
tools/seeds/SeedExporter    demo_data.json           DbSeeder              PostgreSQL
        (dev, thỉnh thoảng) → (file trong repo)   →  (lúc startup)    →   (DB local)
        export DB → JSON       commit git              import JSON → DB      Regions trống mới seed
```

| Bước | Ai / khi nào | Lệnh / trigger |
|------|----------------|----------------|
| **Export** | Dev sửa data test trên DB, muốn cập nhật file seed cho team | `dotnet run --project tools/seeds/SeedExporter` |
| **Import** | Máy mới clone repo, hoặc DB trống (chưa có `Regions`) | `dotnet run` trong `CCB_API/` — `DbSeeder` tự chạy (Development) |

> `DbSeeder` **không** ghi đè DB đã có data. `SeedExporter` **ghi đè** `demo_data.json` — commit file sau khi export nếu muốn chia sẻ.

---

ASP.NET Core Web API — PostgreSQL + EF Core, JWT auth, FluentValidation, AutoMapper, response chuẩn `ApiResponse<T>` + `messageKey` i18n.

## Cây thư mục đầy đủ

```
CCB_API/
├── Program.cs
├── CCB_API.csproj
├── appsettings.json
├── appsettings.Development.json
├── CCB_API.http
├── bin/                          # (hệ thống) Output build — không commit, không sửa tay
├── obj/                          # (hệ thống) Artifact biên dịch tạm — không commit
├── Properties/
│   └── launchSettings.json       # Profile chạy dev (port, env)
├── Controllers/
├── Services/
│   └── Interfaces/
├── Repositories/
│   └── Interfaces/
├── Models/
├── DTOs/
│   ├── Common/
│   ├── Auth/
│   ├── Users/
│   ├── Veterans/
│   ├── … (theo feature)
├── Data/
│   ├── Configurations/
│   └── Seed/
├── Validators/
│   └── … (theo feature)
├── Constants/
├── Helpers/
├── Middleware/
├── Filters/
├── Mappings/
├── Migrations/
├── i18n/
└── wwwroot/
    └── uploads/                  # File upload runtime (ảnh media)
```

## File gốc

| File | Vai trò |
|------|---------|
| `Program.cs` | Entry point: đăng ký DI (DbContext, repo, service), JWT, FluentValidation, AutoMapper, CORS, Swagger; pipeline middleware; seed DB lúc khởi động |
| `CCB_API.csproj` | Project .NET: package references (EF, Npgsql, FluentValidation, AutoMapper, BCrypt, …) |
| `appsettings.json` | Cấu hình mặc định: connection string, JWT, upload path |
| `appsettings.Development.json` | Override cho môi trường Development (connection local, log level) |
| `CCB_API.http` | File REST Client (VS/Rider) — gọi thử API nhanh khi dev |

## Thư mục hệ thống (không mô tả từng file)

| Path | Vai trò |
|------|---------|
| `bin/`, `obj/` | Output và cache build của `dotnet` — tự sinh, thêm vào `.gitignore` |
| `Properties/` | Cấu hình launch IIS Express / Kestrel (`launchSettings.json`) |
| `wwwroot/uploads/` | Thư mục static file — ảnh upload qua `MediaController`; tên file UUID, phục vụ URL `/uploads/...` |

---

## Controllers/

HTTP layer: route REST, `[Authorize]`, gọi service/repository, trả `ApiResponse<T>`. **Không** chứa logic nghiệp vụ dài hay query EF phức tạp (trừ controller đơn giản dùng generic repo).

| File | Route | Vai trò |
|------|-------|---------|
| `AuthController.cs` | `api/auth` | Đăng ký, đăng nhập, quên/reset mật khẩu; trả JWT |
| `UsersController.cs` | `api/users` | CRUD user admin, đổi role, avatar, preferences |
| `RolesController.cs` | `api/roles` | Liệt kê role (admin) — query trực tiếp DbContext |
| `VeteransController.cs` | `api/veterans` | Hồ sơ thương binh: CRUD, tìm kiếm, soft delete |
| `ServiceHistoryController.cs` | `api/service-history` | Quá trình công tác / chiến trường của veteran |
| `VeteranConnectionsController.cs` | `api/veteran-connections` | Kết nối giữa các veteran (lời mời, chấp nhận/từ chối) |
| `MilitaryUnitsController.cs` | `api/military-units` | CRUD đơn vị quân sự |
| `RegionsController.cs` | `api/regions` | CRUD vùng miền / tỉnh thành (DT1 dashboard) |
| `HistoricalPeriodsController.cs` | `api/historical-periods` | CRUD giai đoạn lịch sử — dùng `IGenericRepository<HistoricalPeriod>` |
| `CommunityEventsController.cs` | `api/community-events` | Sự kiện cộng đồng + đăng ký tham gia |
| `EventRegistrationsController.cs` | `api/event-registrations` | Quản lý đăng ký sự kiện (admin duyệt trạng thái) |
| `HistoricalEventsController.cs` | `api/historical-events` | Sự kiện lịch sử DT2 (CMS) |
| `HistoricalFiguresController.cs` | `api/historical-figures` | Nhân vật lịch sử liên kết sự kiện |
| `ArticlesController.cs` | `api/articles` | Bài viết / tin tức CMS |
| `TagsController.cs` | `api/tags` | Thẻ gắn bài viết / sự kiện |
| `MediaController.cs` | `api/media` | Upload và quản lý file media |
| `NotificationsController.cs` | `api/notifications` | Thông báo in-app cho user |
| `AuditLogsController.cs` | `api/audit-logs` | Tra cứu nhật ký thao tác (admin) |
| `DashboardController.cs` | `api/dashboard` | Thống kê DT1/DT2: phân bố tỉnh, timeline, chi tiết tỉnh |
| `SearchController.cs` | `api/search` | Tìm kiếm toàn cục (veteran, bài viết, sự kiện, …) |

---

## Services/

Logic nghiệp vụ, orchestration giữa repository, mapping entity ↔ DTO.

| File | Vai trò |
|------|---------|
| `AuthService.cs` | Xác thực: hash/verify password, phát JWT, reset token |
| `UserService.cs` | Quản lý user: tạo/sửa/xóa, gán role, cập nhật profile |
| `VeteranService.cs` | Nghiệp vụ hồ sơ TB: tạo profile gắn user, validate, soft delete |
| `VeteranConnectionService.cs` | Gửi/chấp nhận/từ chối kết nối veteran |
| `ServiceHistoryService.cs` | CRUD quá trình công tác, gắn đơn vị / giai đoạn |
| `CommunityEventService.cs` | Sự kiện cộng đồng + logic đăng ký |
| `HistoricalEventService.cs` | CMS sự kiện lịch sử, tag, publish |
| `ArticleService.cs` | CMS bài viết, slug, tag, trạng thái xuất bản |
| `TagService.cs` | CRUD tag, kiểm tra trùng tên |
| `MediaService.cs` | Lưu file upload, ghi `MediaFile`, trả URL |
| `NotificationService.cs` | Tạo/đọc/đánh dấu đã đọc thông báo |
| `AuditLogService.cs` | Ghi và truy vấn audit log |
| `DashboardService.cs` | Tổng hợp số liệu dashboard (region, timeline, DT2) |
| `SearchService.cs` | Full-text / multi-entity search |

### `Services/Interfaces/`

Contract DI cho từng service — `IAuthService`, `IUserService`, `IVeteranService`, … (một interface tương ứng mỗi service ở trên).

---

## Repositories/

Truy vấn EF Core, không chứa rule nghiệp vụ phức tạp.

| File | Vai trò |
|------|---------|
| `GenericRepository.cs` | CRUD cơ bản `GetAll/GetById/Add/Update/Delete` cho entity bất kỳ |
| `UserRepository.cs` | Query user kèm role, email lookup, preferences |
| `VeteranRepository.cs` | Query veteran + filter/search; `BackfillMissingProfilesAsync` |
| `ServiceHistoryRepository.cs` | Query lịch sử công tác theo veteran |
| `MilitaryUnitRepository.cs` | Query đơn vị, filter theo region |
| `RegionRepository.cs` | Query vùng miền cho dashboard |
| `CommunityEventRepository.cs` | Query sự kiện + registration count |
| `EventRegistrationRepository.cs` | Query đăng ký theo event/user |
| `VeteranConnectionRepository.cs` | Query kết nối theo veteran / trạng thái |
| `HistoricalEventRepository.cs` | Query sự kiện lịch sử + tag |
| `HistoricalFigureRepository.cs` | Query nhân vật lịch sử |
| `ArticleRepository.cs` | Query bài viết, filter slug/tag/status |
| `TagRepository.cs` | Query tag, kiểm tra usage |
| `MediaRepository.cs` | Query metadata file upload |
| `AuditLogRepository.cs` | Query audit log có phân trang/filter |

### `Repositories/Interfaces/`

`IGenericRepository<T>` + `IUserRepository`, `IVeteranRepository`, … — mirror các repository trên.

---

## Models/

Entity EF Core map bảng PostgreSQL. **Không** dùng trực tiếp làm response API public (dùng DTO).

| File | Bảng / entity | Vai trò |
|------|---------------|---------|
| `User.cs` | users | Tài khoản đăng nhập: email, password hash, profile, preferences |
| `Role.cs` | roles | Vai trò: admin, veteran, user |
| `Permission.cs` | permissions | Quyền chi tiết (RBAC) |
| `RolePermission.cs` | role_permissions | N-N role ↔ permission |
| `UserRole.cs` | user_roles | N-N user ↔ role |
| `AuditLog.cs` | audit_logs | Nhật ký thao tác HTTP (method, path, user, body rút gọn) |
| `Notification.cs` | notifications | Thông báo gửi tới user |
| `MediaFile.cs` | media_files | Metadata file upload (path, mime, uploader) |
| `MilitaryUnit.cs` | military_units | Đơn vị quân sự, liên kết region |
| `Region.cs` | regions | Vùng / tỉnh — dùng dashboard phân bố |
| `HistoricalPeriod.cs` | historical_periods | Giai đoạn lịch sử (VD: kháng chiến chống Mỹ) |
| `Veteran.cs` | veterans | Hồ sơ thương binh / liệt sĩ |
| `ServiceHistory.cs` | service_histories | Quá trình phục vụ / chiến trường của veteran |
| `VeteranConnection.cs` | veteran_connections | Quan hệ kết nối giữa 2 veteran |
| `CommunityEvent.cs` | community_events | Sự kiện cộng đồng |
| `EventRegistration.cs` | event_registrations | User đăng ký tham gia sự kiện |
| `HistoricalEvent.cs` | historical_events | Sự kiện lịch sử DT2 |
| `HistoricalFigure.cs` | historical_figures | Nhân vật lịch sử |
| `HistoricalEventTag.cs` | historical_event_tags | N-N sự kiện ↔ tag |
| `Article.cs` | articles | Bài viết CMS |
| `ArticleTag.cs` | article_tags | N-N bài viết ↔ tag |
| `Tag.cs` | tags | Thẻ phân loại |

---

## DTOs/

Contract request/response API — tách khỏi entity EF.

### `DTOs/Common/`

| File | Vai trò |
|------|---------|
| `ApiResponse.cs` | Wrapper chuẩn `{ success, data, error, messageKey }` + factory `Ok`/`Fail` |
| `IApiResponse.cs` | Interface non-generic cho filter/middleware |
| `ApiErrorDetail.cs` | Chi tiết lỗi: `code`, `messageKey`, `fields[]` |
| `ValidationFieldError.cs` | Lỗi từng field validation |
| `PaginationRequest.cs` | Query phân trang: page, pageSize, sort |
| `PaginatedResponse.cs` | Response list có `items`, `total`, `page` |

### `DTOs/Auth/`

| File | Vai trò |
|------|---------|
| `LoginRequest.cs` | Email + password đăng nhập |
| `LoginResponse.cs` | JWT token + user info |
| `RegisterRequest.cs` | Đăng ký tài khoản mới |
| `ForgotPasswordRequest.cs` | Yêu cầu reset password |
| `ResetPasswordRequest.cs` | Đặt lại password bằng token |

### `DTOs/Users/`

| File | Vai trò |
|------|---------|
| `UserDto.cs` | User trả về client (không có password) |
| `CreateUserRequest.cs` | Admin tạo user |
| `UpdateUserRoleRequest.cs` | Gán/bỏ role |

### `DTOs/Veterans/`

| File | Vai trò |
|------|---------|
| `VeteranDto.cs` | Hồ sơ veteran đầy đủ (kèm service history summary) |
| `CreateVeteranRequest.cs` | Tạo hồ sơ |
| `UpdateVeteranRequest.cs` | Cập nhật hồ sơ |
| `VeteranSearchRequest.cs` | Tham số tìm kiếm/filter |

### `DTOs/VeteranConnections/`

| File | Vai trò |
|------|---------|
| `VeteranConnectionDto.cs` | Kết nối + trạng thái |
| `CreateVeteranConnectionRequest.cs` | Gửi lời mời kết nối |

### `DTOs/ServiceHistory/`

| File | Vai trò |
|------|---------|
| `ServiceHistoryDto.cs` | Một mốc quá trình công tác |
| `CreateServiceHistoryRequest.cs` | Thêm mốc |
| `UpdateServiceHistoryRequest.cs` | Sửa mốc |

### `DTOs/CommunityEvents/`

| File | Vai trò |
|------|---------|
| `CommunityEventDto.cs` | Sự kiện + số đăng ký |
| `CreateCommunityEventRequest.cs` | Tạo sự kiện |
| `UpdateCommunityEventRequest.cs` | Sửa sự kiện |

### `DTOs/HistoricalEvents/`

| File | Vai trò |
|------|---------|
| `HistoricalEventDto.cs` | Sự kiện lịch sử + tags |
| `CreateHistoricalEventRequest.cs` | Tạo |
| `UpdateHistoricalEventRequest.cs` | Cập nhật |

### `DTOs/Articles/`

| File | Vai trò |
|------|---------|
| `ArticleDto.cs` | Bài viết + tags, slug |
| `CreateArticleRequest.cs` | Tạo bài |
| `UpdateArticleRequest.cs` | Sửa bài |

### `DTOs/Tags/`

| File | Vai trò |
|------|---------|
| `TagDto.cs` | Tag trả về |
| `CreateTagRequest.cs` | Tạo tag |

### `DTOs/Media/`

| File | Vai trò |
|------|---------|
| `MediaFileDto.cs` | Metadata file sau upload |

### `DTOs/Roles/`

| File | Vai trò |
|------|---------|
| `RoleDto.cs` | Role + mô tả |

### `DTOs/Dashboard/`

| File | Vai trò |
|------|---------|
| `Dt1DashboardDto.cs` | Tổng hợp thống kê DT1 (veteran, đơn vị, …) |
| `Dt2DashboardDto.cs` | Tổng hợp thống kê DT2 (bài viết, sự kiện, …) |
| `ProvinceDistributionDto.cs` | Phân bố veteran theo tỉnh |
| `ProvinceDetailDto.cs` | Chi tiết một tỉnh |
| `ProvinceDetailRequest.cs` | Query chi tiết tỉnh |
| `ActivityTimelineItemDto.cs` | Một mục timeline hoạt động |

### `DTOs/Search/`

| File | Vai trò |
|------|---------|
| `GlobalSearchResultDto.cs` | Kết quả search gom theo loại entity |

---

## Data/

| File | Vai trò |
|------|---------|
| `AppDbContext.cs` | DbContext EF: `DbSet<>` cho mọi entity, `OnModelCreating` apply config |
| `DbSeeder.cs` | Seed demo data từ `Seed/demo_data.json` khi Development |

### `Data/Configurations/`

Fluent API cấu hình bảng EF (PK, index, quan hệ, soft delete) — một file mỗi entity:

`UserConfiguration`, `RoleConfiguration`, `RolePermissionConfiguration`, `UserRoleConfiguration`, `VeteranConfiguration`, `ServiceHistoryConfiguration`, `MilitaryUnitConfiguration`, `RegionConfiguration`, `CommunityEventConfiguration`, `EventRegistrationConfiguration`, `HistoricalEventConfiguration`, `HistoricalEventTagConfiguration`, `ArticleConfiguration`, `ArticleTagConfiguration`, `VeteranConnectionConfiguration`.

### `Data/Seed/`

| File | Vai trò |
|------|---------|
| `demo_data.json` | Dữ liệu demo commit vào git — `DbSeeder` nạp vào DB lần đầu (Development) |

**Luồng:** xem mục **[tools/](#tools/)** — `SeedExporter` (DB→JSON) và `DbSeeder` (JSON→DB) là hai chiều ngược nhau, không trùng nhau.

---

## Validators/

FluentValidation — rule + `messageKey` (không hard-code tiếng Việt). Đăng ký tự động qua `AddValidatorsFromAssemblyContaining<Program>()`.

| File | Validate |
|------|----------|
| `Auth/LoginRequestValidator.cs` | `LoginRequest` |
| `Auth/RegisterRequestValidator.cs` | `RegisterRequest` |
| `Users/CreateUserRequestValidator.cs` | `CreateUserRequest` |
| `Veterans/CreateVeteranRequestValidator.cs` | `CreateVeteranRequest` |
| `Veterans/UpdateVeteranRequestValidator.cs` | `UpdateVeteranRequest` |
| `ServiceHistory/CreateServiceHistoryRequestValidator.cs` | `CreateServiceHistoryRequest` |
| `CommunityEvents/CreateCommunityEventRequestValidator.cs` | `CreateCommunityEventRequest` |
| `HistoricalEvents/CreateHistoricalEventRequestValidator.cs` | `CreateHistoricalEventRequest` |
| `Articles/CreateArticleRequestValidator.cs` | `CreateArticleRequest` |

---

## Constants/

| File | Vai trò |
|------|---------|
| `ErrorCodes.cs` | Mã lỗi machine-readable: `NOT_FOUND`, `EMAIL_ALREADY_USED`, … |
| `ErrorMessageKeys.cs` | Key i18n tương ứng lỗi nghiệp vụ |
| `SuccessMessageKeys.cs` | Key i18n thông báo thành công |
| `ValidationMessageKeys.cs` | Key i18n lỗi validation FluentValidation |

---

## Helpers/

Utility thuần — không phụ thuộc HTTP pipeline.

| File | Vai trò |
|------|---------|
| `ApiErrors.cs` | Factory lỗi chuẩn: `NotFound`, `ValidationFailed`, … gắn `ErrorCodes` + `messageKey` |
| `ApiMessages.cs` | Resolve message success/error từ key + culture |
| `DbExceptionHelper.cs` | Map PostgreSQL exception (unique, FK) → `ApiErrorDetail` |
| `InvalidModelStateResponseFactory.cs` | Model binding fail → `ApiResponse` + field errors |
| `JwtHelper.cs` | Tạo/parse JWT claims |
| `PasswordHelper.cs` | BCrypt hash/verify password |
| `PaginationHelper.cs` | Tính skip/take, build `PaginatedResponse` |
| `SlugHelper.cs` | Sinh slug URL-friendly từ title |
| `RegionNameNormalizer.cs` | Chuẩn hóa tên tỉnh/vùng cho dashboard |
| `ValidationMessageFallbacks.cs` | Fallback text khi thiếu key i18n (dev) |
| `ValidationRuleExtensions.cs` | Extension FluentValidation: `.WithMessageKey(...)` |

---

## Middleware/

| File | Vai trò |
|------|---------|
| `ExceptionMiddleware.cs` | Bắt mọi exception chưa xử lý → JSON `ApiResponse` + log |
| `AuditLogMiddleware.cs` | Sau POST/PUT/DELETE thành công → ghi audit log (ẩn body nhạy cảm auth/users) |

---

## Filters/

| File | Vai trò |
|------|---------|
| `ApiResponseEnrichmentFilter.cs` | Action filter: gắn `traceId`, chuẩn hóa legacy error response |

---

## Mappings/

| File | Vai trò |
|------|---------|
| `MappingProfile.cs` | AutoMapper profile: `User→UserDto`, `Veteran→VeteranDto`, `Article→ArticleDto`, … |

---

## Migrations/

EF Core migration — **không sửa tay** sau khi đã apply; tạo mới bằng `dotnet ef migrations add`.

| File | Vai trò |
|------|---------|
| `20260517101839_InitialCreate.cs` (+ `.Designer.cs`) | Schema DB ban đầu |
| `20260522111120_AddUserPreferences.cs` (+ `.Designer.cs`) | Thêm cột preferences user (theme, locale) |
| `20260604150608_ReplaceMilitaryUnitParentWithRegion2.cs` (+ `.Designer.cs`) | Đơn vị quân sự liên kết region thay parent unit |
| `AppDbContextModelSnapshot.cs` | Snapshot model hiện tại cho EF |

---

## i18n/

| File | Vai trò |
|------|---------|
| `vn.json` | Message backend tiếng Việt — key khớp `*MessageKeys` |
| `en.json` | Message backend tiếng Anh |
| `README.md` | Hướng dẫn thêm/sửa key backend |

---

## tests/ (top-level, ngang `CCB_API` / `CCB_WEB` / `doc`)

Kiểm thử **xuyên hệ thống** — không thuộc riêng backend/frontend.

```
tests/
├── api/                         # Black-box API (HTTP) — script PowerShell
│   ├── test_all_apis.ps1        # Chạy loạt request test các endpoint
│   ├── README.md                # Cách chạy test
│   ├── api_test_report.md       # Báo cáo kết quả (nếu có)
│   └── test_results.json        # Output JSON kết quả test
└── e2e/                         # End-to-end FE → BE (Playwright/Cypress) — thêm sau
    └── README.md
```

- **API/E2E black-box** (gọi qua HTTP/UI): đặt trong `tests/`.
- **Unit test .NET** (xUnit bám code backend): project riêng `CCB_API.Tests/`, **không** để trong `tests/`.

---

## Quy tắc layer (tóm tắt)

| Folder | Chứa | Không chứa |
|--------|------|------------|
| **Controllers** | Route, auth, gọi service, trả `ApiResponse` | Logic DB dài, validation phức tạp |
| **Services** | Rule nghiệp vụ, orchestration | Raw SQL trong controller |
| **Repositories** | Query EF | Business rule phức tạp |
| **Models** | Entity EF | DTO public API |
| **DTOs** | Request/response contract | Entity EF |
| **Validators** | FluentValidation + `messageKey` | Message tiếng Việt cứng |

## Luồng thêm API mới (AI)

Ví dụ entity `Notifications`:

1. `Models/Notification.cs` (nếu chưa có bảng)
2. `DTOs/Notifications/` — request/response
3. `Validators/Notifications/` — FluentValidation + key
4. `Repositories/` + `Interfaces/` — `INotificationRepository`
5. `Services/` + `Interfaces/` — `INotificationService`
6. `Controllers/NotificationsController.cs`
7. Key i18n: `CCB_API/i18n/*.json` + `CCB_WEB/src/i18n/*.json`
8. Frontend: xem **§14.1** `.cursor/rules/CCB-frontend.mdc`

Chi tiết response/error: `.cursor/rules/CCB-backend.mdc`.

---

# CCB_WEB (frontend)

React 19 + Vite + Tailwind v4 + shadcn/ui. Kiến trúc `features/<role>/<feature>/` — **không** dùng `src/pages/`, `src/hooks/`, `src/services/` gốc.

## Cây thư mục đầy đủ

```
CCB_WEB/
├── package.json
├── vite.config.ts
├── tsconfig.json, tsconfig.app.json, tsconfig.node.json
├── index.html
├── .env                          # VITE_API_URL (local — không commit secret)
├── node_modules/                 # (hệ thống) dependencies npm — không sửa tay
├── public/                       # Static asset phục vụ URL gốc (/favicon, …)
│   └── user-home/                # Ảnh hero/pattern trang user
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── config.ts
    ├── vite-env.d.ts
    ├── ui/
    ├── styles/
    ├── lib/
    ├── theme/
    ├── i18n/
    ├── core/api/
    ├── shared/
    │   ├── auth/
    │   └── profile/              # Hồ sơ — dùng chung mọi role đã login
    ├── layout/
    └── features/
        ├── public/
        ├── admin/
        └── user/
```

## File gốc `src/`

| File | Vai trò |
|------|---------|
| `main.tsx` | Bootstrap: ThemeProvider, I18nProvider, BrowserRouter, AppToaster, import CSS/Leaflet |
| `App.tsx` | Định nghĩa toàn bộ `<Routes>` — public, `/user/*`, `/admin/*` |
| `config.ts` | `API_BASE_URL` từ `VITE_API_URL` |
| `vite-env.d.ts` | Type cho `import.meta.env` |

---

## Nguyên tắc kiến trúc

### 1. `features/<role>/<feature>/`

| Cấp | Ví dụ | Mục đích |
|-----|--------|----------|
| **role** | `public`, `admin`, `user` | Khớp route + layout — **không** tạo role ảo (vd. `profile`) |
| **feature** | `users`, `tags`, `home` | Một nghiệp vụ thuộc **một** role |

> **`public`** = chưa đăng nhập (landing, login). **`profile`** không phải role — trang hồ sơ dùng chung mọi role đã login → đặt `shared/profile/`.

### 2. Một feature thường gồm

| File | Đặt tên | Làm gì |
|------|---------|--------|
| `*Page.tsx` | `UsersPage.tsx` | Trang route — điều phối UI, gọi hook |
| `use*List.ts` / `use*.ts` | `useUsersList.ts` | State list / data: load, search, pagination |
| `*Service.ts` | `usersService.ts` | Gọi HTTP (`apiClient`), map body |
| `*.types.ts` | `user.types.ts` | Type entity, form, query — khớp backend DTO |
| `components/` | (tùy) | UI **chỉ 1 page** feature dùng |
| `*Dialog.tsx` | (tùy) | Modal chỉ feature đó |

### 3. Quy tắc `shared` (ưu tiên cao)

**Nguyên tắc:** UI / page / service nào **≥ 2 page** hoặc **≥ 2 role** dùng → **không** tạo folder feature riêng cùng cấp với `admin`/`user`.

| Phạm vi dùng | Đặt tại | Ví dụ |
|--------------|---------|--------|
| **1 page**, 1 role | `features/<role>/<feature>/` hoặc `.../components/` | Chart chỉ dashboard |
| **≥ 2 page**, cùng role | `features/<role>/_shared/<nhóm>/` | Kit CRUD admin |
| **≥ 2 role** hoặc **cross-layout** | `src/shared/<nhóm>/` | `auth/` (guard), **`profile/`** (page) |

**Ví dụ `auth` vs `public/auth`:** Login UI ở `features/public/auth/` (guest). Guard route `RequireAuth` bọc **cả** `/user/*` và `/admin/*` → `shared/auth/`.

**Ví dụ `profile`:** `/admin/profile` hôm nay; sau này `/user/profile` — cùng một `ProfilePage` → `shared/profile/`, **không** `features/public/profile` (public = guest) và **không** `features/profile/` (profile không phải role).

**Dò trước — dùng lại dù khác role:** Trước khi thêm UI/hook/layout mới, tìm trong `@/ui`, `src/shared/`, `features/<role>/_shared/` và page mẫu. **Đã có sẵn thì import xài** — kể cả nằm dưới `features/admin/` khi đang làm `user`, hoặc ngược lại. Không fork duplicate; chỉ tạo bản riêng khi hành vi khác thật, rồi cân nhắc nâng lên `_shared` / `shared/`. Chi tiết: `.cursor/rules/CCB-frontend.mdc` §4.1.

---

## `core/api/`

| File | Vai trò |
|------|---------|
| `apiClient.ts` | Axios instance, gắn Bearer token, base URL |
| `unwrapApi.ts` | Bọc `ApiResponse` — throw nếu `success: false` |
| `api.types.ts` | `ApiResponse`, `PaginatedResponse`, lỗi validation |

---

## `lib/`

Util **không** gắn một feature cụ thể.

| File | Vai trò |
|------|---------|
| `utils.ts` | `cn()` và helper Tailwind/shadcn |
| `appToast.ts` | Toast success/error chuẩn app |
| `apiError.ts` | Parse lỗi API → message hiển thị |
| `authStorage.ts` | JWT + user trong localStorage — **dùng bởi** guard, apiClient, header (xem [Auth — tách 3 lớp](#auth--tách-3-lớp-đừng-nhầm)) |
| `crudForm.ts` | Helper form CRUD admin |
| `dateTimeForm.ts` | Format/parsing datetime cho form |
| `mediaUrl.ts` | Build URL ảnh upload từ API |
| `toastI18n.ts` | Resolve toast text từ `messageKey` |

---

## `ui/`

shadcn/ui primitives — **không** logic nghiệp vụ.

| File | Vai trò |
|------|---------|
| `button.tsx`, `input.tsx`, `label.tsx`, `textarea.tsx` | Form controls |
| `dialog.tsx`, `alert-dialog.tsx`, `sheet.tsx` | Overlay / drawer |
| `table.tsx`, `card.tsx`, `badge.tsx` | Layout & data display |
| `dropdown-menu.tsx`, `select.tsx`, `tooltip.tsx` | Menu & picker |
| `separator.tsx`, `skeleton.tsx`, `spinner.tsx` | UI phụ |
| `sonner.tsx` | Toaster wrapper (dùng trong `main.tsx`) |

---

## `theme/`

| File | Vai trò |
|------|---------|
| `colors.json` | Token màu semantic (light/dark) |
| `ThemeProvider.tsx` | Context theme + persist `ccb.theme` |
| `applyThemeColors.ts` | Inject CSS variables lúc boot |

---

## `i18n/`

| File | Vai trò |
|------|---------|
| `vi.json`, `en.json` | Chuỗi UI + map `messageKey` từ API |
| `I18nProvider.tsx` | Context ngôn ngữ, hàm `t()` |

---

## `styles/`

| File | Vai trò |
|------|---------|
| `index.css` | Tailwind v4, token global, import app |

---

## Auth — tách 3 lớp (đừng nhầm)

| Lớp | Path | Làm gì | Vì sao ở đó |
|-----|------|--------|-------------|
| **Trang login (guest)** | `features/public/auth/` | `LoginPage`, `authService` — form đăng nhập/đăng ký, gọi `POST /api/auth/login` | Chỉ user **chưa** login; thuộc role `public` |
| **Route guard (cross-role)** | `shared/auth/` | `RequireAuth` — chặn route nếu thiếu token hoặc thiếu role (`roles={["admin"]}`) | Bọc **cả** `/user/*` lẫn `/admin/*` → ≥ 2 khu → `shared/` |
| **Lưu token (util)** | `lib/authStorage.ts` | `getAccessToken`, `setAuth`, `isAdmin`, `hasRole` — localStorage + snapshot user | Không UI, dùng khắp app (apiClient, header, guard) |

```
/login (public)  →  setAuth()  →  token trong localStorage
                                      ↓
App.tsx:  <Route element={<RequireAuth />}>              ← có JWT
            ├─ /forbidden  (thiếu quyền — §14)
            ├─ /user/*
            └─ /admin/*
                 ├─ /admin/profile, /admin/notifications  (mọi role đã login)
                 └─ <RequireAuth roles={["admin"]} />    ← thiếu admin → /forbidden
                      └─ /admin/users, …
```

### `shared/auth/`

| File | Vai trò |
|------|---------|
| `RequireAuth.tsx` | Guard route. Thiếu JWT → `/login`. Có `roles` mà thiếu role → `/forbidden` (§14) |
| `ForbiddenPage.tsx` | Trang “Bạn không có quyền” — `forbidden.css` (custom sau) |
| `authRouting.ts` | `getDefaultHomePath`, `resolvePostLoginPath`, `canAccessPath`, `FORBIDDEN_PATH` |

```tsx
// Mọi user đã login
<Route element={<RequireAuth />}>

// Chỉ admin (CRUD)
<Route element={<RequireAuth roles={["admin"]} />}>
```

### `features/public/auth/`

| File | Vai trò |
|------|---------|
| `LoginPage.tsx` | UI login / register / forgot password |
| `authService.ts` | Gọi API auth; sau login gọi `setAuth()` từ `lib/authStorage` |

---

Hồ sơ cá nhân — **mọi role** đã đăng nhập (admin, veteran, user). Một page, nhiều layout/route.

| File | Vai trò |
|------|---------|
| `ProfilePage.tsx` | Form tài khoản + (nếu veteran) hồ sơ TB |
| `profileService.ts` | GET/PUT `/api/auth/me` |
| `profile.types.ts` | Type profile form |
| `profileValidation.ts` | Validate client account + veteran section |

Route hiện tại: `/admin/profile` (trong `AdminLayout`). Khi thêm `/user/profile` → **reuse** cùng `ProfilePage`, không copy sang `features/user/`.

---

## `layout/`

### `layout/admin/`

| File | Vai trò |
|------|---------|
| `AdminLayout.tsx` | Wrapper `/admin/*` — gọi `AppShellLayout` + nav admin |
| `adminNav.ts` | Cấu hình menu sidebar admin |
| `AdminHomeRedirect.tsx` | `/admin` → admin: dashboard; non-admin: `/forbidden` |

### `layout/user/`

| File | Vai trò |
|------|---------|
| `UserLayout.tsx` | Wrapper `/user/*` — gọi `UserShellLayout` |

---

## `features/public/`

> **Auth (login):** xem mục [Auth — tách 3 lớp](#auth--tách-3-lớp-đừng-nhầm) — `features/public/auth/` vs `shared/auth/` vs `lib/authStorage`.

### `features/public/landing/`

| File | Vai trò |
|------|---------|
| `LandingPage.tsx` | Trang chủ `/` |
| `LandingHeader.tsx`, `LandingFooter.tsx`, `LandingLogo.tsx` | Chrome landing |
| `landingContent.ts` | Copy tĩnh / cấu hình section |
| `landing.css` | Style riêng landing |

---

## `features/admin/_shared/crud/`

Kit list + form CRUD — dùng bởi **≥ 2** trang admin.

| File | Vai trò |
|------|---------|
| `AdminListPageShell.tsx` | Layout page list: header, toolbar, table, pagination |
| `DataTable.tsx` | Bảng generic + empty |
| `TableToolbar.tsx` | Search, filter, nút tạo mới |
| `PaginationControls.tsx` | Phân trang |
| `PageHeader.tsx` | Tiêu đề + mô tả page |
| `LoadingState.tsx` | Skeleton / loading |
| `EmptyState.tsx` | Không có dữ liệu |
| `CreateEditDialog.tsx` | Dialog form tạo/sửa |
| `DeleteConfirmDialog.tsx` | Xác nhận xóa |
| `AdminCrudDialogs.tsx` | Bundle dialog từ `useAdminCrudForm` |
| `FormField.tsx` | Label + input + lỗi dưới ô |
| `TableRowActions.tsx` | Nút view/edit/delete |
| `adminActionsColumn.tsx` | Cột actions TanStack Table |
| `useAdminList.ts` | Hook list server-side |
| `useAdminCrudForm.ts` | Hook form CRUD: validate, submit, delete |
| `types.ts` | `PaginatedResult`, type dùng chung kit |
| `index.ts` | Barrel — `@/features/admin/_shared/crud` |

---

## `features/admin/_shared/shell/`

Chrome quanh mọi trang `/admin/*`.

| File | Vai trò |
|------|---------|
| `AppShellLayout.tsx` | Khung: header + sidebar + `<Outlet />` + footer |
| `AppHeader.tsx` | Top bar, menu mobile, theme, lang, user |
| `AppSidebar.tsx` | Sidebar desktop |
| `AppSidebarDrawer.tsx` | Sidebar mobile (sheet) |
| `AppSidebarNav.tsx` | Render link từ `NavItem[]` |
| `AppFooter.tsx` | Footer admin |
| `ThemeToggle.tsx` | Đổi light/dark |
| `LanguageSwitcher.tsx` | vi / en |
| `NotificationDropdown.tsx` | Dropdown chuông — §14.1 `.cursor/rules/CCB-frontend.mdc` |
| `UserMenuDropdown.tsx` | Menu user + logout |
| `types.ts` | `NavItem` |
| `index.ts` | Barrel export |

---

## `features/admin/` — từng feature

Mỗi feature CRUD chuẩn: `*Page.tsx`, `use*List.ts`, `*Service.ts`, `*.types.ts`.

| Folder | File đặc biệt | API chính |
|--------|---------------|-----------|
| `dashboard/` | `DashboardPage.tsx`, `useDashboardStats.ts`, `useDashboardCommunity.ts`, `dashboardService.ts`, `dashboard.types.ts` | `/api/dashboard/*` |
| `dashboard/components/` | `StatCard`, `SimpleBarChart`, `ActivityTimeline`, `CommunityDistributionMap`, `ProvinceDetailPanel`, `vietnamMapUtils.ts` | Chỉ dashboard dùng |
| `users/` | `mediaService.ts`, `rolesService.ts` | `/api/users`, upload avatar |
| `veterans/` | `VeteranProfileDialog.tsx`, `ServiceHistoryDialog.tsx`, `serviceHistoryService.ts` | `/api/veterans`, service-history |
| `tags/` | `TagsPage.tsx`, … | `/api/tags` |
| `periods/` | `PeriodsPage.tsx`, `historicalPeriodsService.ts` | `/api/historical-periods` |
| `units/` | `UnitsPage.tsx`, `militaryUnitsService.ts` | `/api/military-units` |
| `regions/` | `RegionsPage.tsx`, `regionsService.ts` | `/api/regions` |
| `community-events/` | `CommunityEventsPage.tsx`, … | `/api/community-events` |
| `event-registrations/` | `EventRegistrationsPage.tsx`, … | `/api/event-registrations` |
| `historical-events/` | `HistoricalEventsPage.tsx`, … | `/api/historical-events` |
| `historical-figures/` | `HistoricalFiguresPage.tsx`, … | `/api/historical-figures` |
| `articles/` | `ArticlesPage.tsx`, … | `/api/articles` |
| `notifications/` | Hook, service, page | `/api/notifications` — §14.1 |

---

## `features/user/`

Khu vực người dùng đã đăng nhập (`/user/*`).

### `features/user/_shared/shell/`

| File | Vai trò |
|------|---------|
| `UserShellLayout.tsx` | Khung user: header + sidebar + `<Outlet />` + footer |
| `UserHeader.tsx`, `userHeader.css` | Top bar user |
| `UserSidebar.tsx`, `UserSidebarDrawer.tsx`, `userSidebar.css` | Nav desktop / mobile |
| `UserFooter.tsx`, `userFooter.css`, `userFooterContent.ts` | Footer user |
| `userNav.ts` | Cấu hình menu sidebar user |
| `userSidebar.types.ts` | Type nav / sidebar data |
| `userSidebarService.ts` | API data cho sidebar (nếu cần) |
| `useUserSidebarData.ts` | Hook load sidebar |
| `index.ts` | Barrel export |

### `features/user/` — pages

| Folder | File | Route (hiện tại) |
|--------|------|------------------|
| `home/` | `UserHomePage.tsx`, `useUserHomeData.ts`, `userHomeService.ts`, `userHomeContent.ts`, `userHome.css` | *(chưa gắn route — dự kiến `/user` hoặc `/user/home`)* |
| `explore/` | `ExplorePage.tsx` | `/user/explore` (index redirect) |
| `history/` | `HistoryPage.tsx` | `/user/history` |
| `library/` | `LibraryPage.tsx` | `/user/library` |

---

## Routes (`App.tsx`)

| Path | Feature |
|------|---------|
| `/` | `features/public/landing/LandingPage` |
| `/login` | `features/public/auth/LoginPage` |
| `/user/explore` | `features/user/explore/ExplorePage` |
| `/user/history` | `features/user/history/HistoryPage` |
| `/user/library` | `features/user/library/LibraryPage` |
| `/admin/profile` | `shared/profile/ProfilePage` |
| `/admin/dashboard` | `features/admin/dashboard/DashboardPage` |
| `/admin/users` | `features/admin/users/UsersPage` |
| `/admin/tags` | `features/admin/tags/TagsPage` |
| `/admin/periods` | `features/admin/periods/PeriodsPage` |
| `/admin/units` | `features/admin/units/UnitsPage` |
| `/admin/regions` | `features/admin/regions/RegionsPage` |
| `/admin/community-events` | `features/admin/community-events/CommunityEventsPage` |
| `/admin/event-registrations` | `features/admin/event-registrations/EventRegistrationsPage` |
| `/admin/historical-events` | `features/admin/historical-events/HistoricalEventsPage` |
| `/admin/historical-figures` | `features/admin/historical-figures/HistoricalFiguresPage` |
| `/admin/articles` | `features/admin/articles/ArticlesPage` |

---

## Ví dụ feature chuẩn: `features/admin/tags/`

```
tags/
├── TagsPage.tsx
├── useTagsList.ts
├── tagsService.ts
└── tag.types.ts
```

Import kit: `import { AdminListPageShell, FormField, … } from "@/features/admin/_shared/crud"`

---

## Checklist AI — feature admin CRUD mới

Ví dụ: `notifications` (đã có API backend).

1. **Tạo folder** `features/admin/notifications/` (chỉ file cần thiết, không scaffold thừa):
   - `NotificationsPage.tsx`
   - `useNotificationsList.ts`
   - `notificationsService.ts`
   - `notification.types.ts` — đọc DTO backend trước khi gõ type
2. **Không** copy `DataTable` vào feature — import `@/features/admin/_shared/crud`
3. **Route** — thêm `<Route>` trong `App.tsx` (hoặc `routes/admin.routes.tsx` khi đã tách)
4. **Menu** — `adminNav.ts` / `userNav.ts` nếu cần (**trừ notifications** — §14.1)
5. **i18n** — key trong `src/i18n/vi.json`, `en.json`
6. UI chỉ 1 page → không tạo `features/admin/_shared/notifications/`

## Checklist AI — component UI

| Câu hỏi | Hành động |
|----------|-----------|
| Chỉ 1 page feature dùng? | `features/.../<feature>/components/Component.tsx` |
| ≥ 2 page admin? | `features/admin/_shared/crud/` hoặc `shell/` |
| ≥ 2 role (admin + veteran)? | `src/shared/...` |
| Nút/input shadcn? | `ui/` (CLI shadcn → alias `@/ui`) |

## Checklist AI — chỉ sửa backend

Tuân `.cursor/rules/CCB-backend.mdc` + bảng folder API ở trên; sau đó cập nhật feature WEB tương ứng (service + types), **không** để path `src/services/` cũ.

---

## Quy ước đặt tên

| Vị trí | Quy ước |
|--------|---------|
| Role | `admin`, `veteran`, `user`, `public` |
| Feature folder | kebab-case: `community-events` |
| Page / component | PascalCase: `TagsPage.tsx` |
| Hook | `use` + PascalCase: `useTagsList.ts` |
| Service | camelCase + `Service`: `tagsService.ts` |
| Types file | `<entity>.types.ts` |
| Role shared | `_shared` (tránh nhầm `src/shared`) |

---

## Alias import (`@/` → `src/`)

| Import | Path |
|--------|------|
| `@/ui/button` | `src/ui/button.tsx` |
| `@/features/admin/tags/TagsPage` | feature page |
| `@/features/admin/_shared/crud` | barrel CRUD |
| `@/layout/admin/AdminLayout` | layout |
| `@/shared/auth/RequireAuth` | guard |
| `@/shared/profile/ProfilePage` | hồ sơ cross-role |
| `@/core/api/apiClient` | HTTP |
| `@/lib/appToast` | util |

Trong cùng feature: ưu tiên relative `./useTagsList`, `./tagsService`.

---

## Bảng quyết định nhanh

| Loại | Đặt tại |
|------|---------|
| shadcn primitive | `ui/` |
| Trang + hook + API 1 nghiệp vụ admin | `features/admin/<feature>/` |
| Kit bảng / form list (≥ 2 page admin) | `features/admin/_shared/crud/` |
| Header, sidebar admin | `features/admin/_shared/shell/` |
| Chart chỉ dashboard | `features/admin/dashboard/components/` |
| Login, landing | `features/public/auth/`, `features/public/landing/` |
| Trang user (explore, history, …) | `features/user/<feature>/` |
| Shell user (header, sidebar) | `features/user/_shared/shell/` |
| Hồ sơ cá nhân (≥ 2 role) | `shared/profile/` |
| Guard đăng nhập / role | `shared/auth/RequireAuth` |
| Layout + menu | `layout/admin/` |
| axios, ApiResponse type | `core/api/` |
| Toast, lỗi API helper | `lib/` |
| Controller / Service / DTO | `CCB_API/` theo bảng API ở trên |

---

## Trạng thái tài liệu

| Mục | Ghi chú |
|-----|---------|
| CCB_WEB `src/` | **Đã mô tả chi tiết** — cây thư mục + từng file code (phần trên) |
| `features/user/home/` | Có page, **chưa** gắn route trong `App.tsx` |
| `features/admin/notifications/` | §14.1 `.cursor/rules/CCB-frontend.mdc` |
| `features/veteran/` | Kế hoạch sau |
| CCB_API | **Đã mô tả chi tiết** — cây thư mục + từng file code (phần trên) |

**Tham chiếu thêm:** `.cursor/rules/CCB-frontend.mdc`, `.cursor/rules/CCB-backend.mdc`, `doc/PROJECT_SPEC.md`.

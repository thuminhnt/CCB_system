# PROMPT — Backend ASP.NET Core 8 Web API — Veteran System

## BỐI CẢNH

Đây là backend cho hệ thống quản lý cộng đồng cựu chiến binh gồm 2 phân hệ:
- **Đề tài 1:** Quản lý thông tin, kết nối cộng đồng CCB
- **Đề tài 2:** Cổng thông tin lịch sử số và truyền thông

Project đã được tạo sẵn bằng `dotnet new webapi`. Hãy implement toàn bộ backend theo spec dưới đây.

---

## TECH STACK

- ASP.NET Core 8 Web API
- Entity Framework Core 8 + Npgsql (PostgreSQL)
- ASP.NET Core Identity + JWT Bearer Authentication
- FluentValidation
- Swagger / Scalar
- Cloudinary SDK (upload file)
- AutoMapper

---

## CÀI ĐẶT PACKAGES

```bash
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
dotnet add package Microsoft.EntityFrameworkCore.Tools
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package Microsoft.AspNetCore.Identity.EntityFrameworkCore
dotnet add package FluentValidation.AspNetCore
dotnet add package AutoMapper.Extensions.Microsoft.DependencyInjection
dotnet add package CloudinaryDotNet
dotnet add package Swashbuckle.AspNetCore
dotnet add package BCrypt.Net-Next
```

---

## CẤU TRÚC FOLDER

```
VeteranSystemAPI/
├── Program.cs
├── appsettings.json
├── appsettings.Development.json
│
├── Controllers/
│   ├── AuthController.cs
│   ├── UsersController.cs
│   ├── MilitaryUnitsController.cs
│   ├── RegionsController.cs
│   ├── HistoricalPeriodsController.cs
│   ├── VeteransController.cs
│   ├── ServiceHistoryController.cs
│   ├── VeteranConnectionsController.cs
│   ├── CommunityEventsController.cs
│   ├── EventRegistrationsController.cs
│   ├── HistoricalEventsController.cs
│   ├── HistoricalFiguresController.cs
│   ├── ArticlesController.cs
│   ├── TagsController.cs
│   ├── MediaController.cs
│   ├── AuditLogsController.cs
│   └── DashboardController.cs
│
├── Models/
│   ├── User.cs
│   ├── Role.cs
│   ├── Permission.cs
│   ├── RolePermission.cs
│   ├── UserRole.cs
│   ├── AuditLog.cs
│   ├── Notification.cs
│   ├── MediaFile.cs
│   ├── MilitaryUnit.cs
│   ├── Region.cs
│   ├── HistoricalPeriod.cs
│   ├── Veteran.cs
│   ├── ServiceHistory.cs
│   ├── VeteranConnection.cs
│   ├── CommunityEvent.cs
│   ├── EventRegistration.cs
│   ├── HistoricalEvent.cs
│   ├── HistoricalFigure.cs
│   ├── Article.cs
│   ├── Tag.cs
│   ├── ArticleTag.cs
│   └── HistoricalEventTag.cs
│
├── DTOs/
│   ├── Common/
│   │   ├── ApiResponse.cs
│   │   └── PaginatedResponse.cs
│   ├── Auth/
│   │   ├── RegisterRequest.cs
│   │   ├── LoginRequest.cs
│   │   ├── LoginResponse.cs
│   │   ├── ForgotPasswordRequest.cs
│   │   └── ResetPasswordRequest.cs
│   ├── Veterans/
│   │   ├── VeteranDto.cs
│   │   ├── CreateVeteranRequest.cs
│   │   ├── UpdateVeteranRequest.cs
│   │   └── VeteranSearchRequest.cs
│   ├── ServiceHistory/
│   │   ├── ServiceHistoryDto.cs
│   │   ├── CreateServiceHistoryRequest.cs
│   │   └── UpdateServiceHistoryRequest.cs
│   ├── CommunityEvents/
│   │   ├── CommunityEventDto.cs
│   │   ├── CreateCommunityEventRequest.cs
│   │   └── UpdateCommunityEventRequest.cs
│   ├── HistoricalEvents/
│   │   ├── HistoricalEventDto.cs
│   │   ├── CreateHistoricalEventRequest.cs
│   │   └── UpdateHistoricalEventRequest.cs
│   ├── Articles/
│   │   ├── ArticleDto.cs
│   │   ├── CreateArticleRequest.cs
│   │   └── UpdateArticleRequest.cs
│   ├── Tags/
│   │   ├── TagDto.cs
│   │   └── CreateTagRequest.cs
│   ├── Media/
│   │   └── MediaFileDto.cs
│   ├── Dashboard/
│   │   ├── Dt1DashboardDto.cs
│   │   └── Dt2DashboardDto.cs
│   └── Users/
│       ├── UserDto.cs
│       └── UpdateUserRoleRequest.cs
│
├── Services/
│   ├── Interfaces/
│   │   ├── IAuthService.cs
│   │   ├── IUserService.cs
│   │   ├── IVeteranService.cs
│   │   ├── IServiceHistoryService.cs
│   │   ├── ICommunityEventService.cs
│   │   ├── IHistoricalEventService.cs
│   │   ├── IArticleService.cs
│   │   ├── ITagService.cs
│   │   ├── IMediaService.cs
│   │   ├── INotificationService.cs
│   │   ├── IAuditLogService.cs
│   │   └── IDashboardService.cs
│   ├── AuthService.cs
│   ├── UserService.cs
│   ├── VeteranService.cs
│   ├── ServiceHistoryService.cs
│   ├── CommunityEventService.cs
│   ├── HistoricalEventService.cs
│   ├── ArticleService.cs
│   ├── TagService.cs
│   ├── MediaService.cs
│   ├── NotificationService.cs
│   ├── AuditLogService.cs
│   └── DashboardService.cs
│
├── Repositories/
│   ├── Interfaces/
│   │   ├── IGenericRepository.cs
│   │   ├── IUserRepository.cs
│   │   ├── IVeteranRepository.cs
│   │   ├── IServiceHistoryRepository.cs
│   │   ├── IMilitaryUnitRepository.cs
│   │   ├── IRegionRepository.cs
│   │   ├── ICommunityEventRepository.cs
│   │   ├── IEventRegistrationRepository.cs
│   │   ├── IVeteranConnectionRepository.cs
│   │   ├── IHistoricalEventRepository.cs
│   │   ├── IHistoricalFigureRepository.cs
│   │   ├── IArticleRepository.cs
│   │   ├── ITagRepository.cs
│   │   ├── IMediaRepository.cs
│   │   └── IAuditLogRepository.cs
│   ├── GenericRepository.cs
│   ├── UserRepository.cs
│   ├── VeteranRepository.cs
│   ├── ServiceHistoryRepository.cs
│   ├── MilitaryUnitRepository.cs
│   ├── RegionRepository.cs
│   ├── CommunityEventRepository.cs
│   ├── EventRegistrationRepository.cs
│   ├── VeteranConnectionRepository.cs
│   ├── HistoricalEventRepository.cs
│   ├── HistoricalFigureRepository.cs
│   ├── ArticleRepository.cs
│   ├── TagRepository.cs
│   ├── MediaRepository.cs
│   └── AuditLogRepository.cs
│
├── Validators/
│   ├── Auth/
│   │   ├── RegisterRequestValidator.cs
│   │   └── LoginRequestValidator.cs
│   ├── Veterans/
│   │   ├── CreateVeteranRequestValidator.cs
│   │   └── UpdateVeteranRequestValidator.cs
│   ├── ServiceHistory/
│   │   └── CreateServiceHistoryRequestValidator.cs
│   ├── CommunityEvents/
│   │   └── CreateCommunityEventRequestValidator.cs
│   ├── HistoricalEvents/
│   │   └── CreateHistoricalEventRequestValidator.cs
│   └── Articles/
│       └── CreateArticleRequestValidator.cs
│
├── Data/
│   ├── AppDbContext.cs
│   ├── Configurations/
│   │   ├── UserConfiguration.cs
│   │   ├── RoleConfiguration.cs
│   │   ├── RolePermissionConfiguration.cs
│   │   ├── UserRoleConfiguration.cs
│   │   ├── MilitaryUnitConfiguration.cs
│   │   ├── RegionConfiguration.cs
│   │   ├── VeteranConfiguration.cs
│   │   ├── ServiceHistoryConfiguration.cs
│   │   ├── VeteranConnectionConfiguration.cs
│   │   ├── CommunityEventConfiguration.cs
│   │   ├── EventRegistrationConfiguration.cs
│   │   ├── HistoricalEventConfiguration.cs
│   │   ├── ArticleConfiguration.cs
│   │   ├── ArticleTagConfiguration.cs
│   │   └── HistoricalEventTagConfiguration.cs
│   └── Migrations/
│
├── Middleware/
│   ├── ExceptionMiddleware.cs
│   └── AuditLogMiddleware.cs
│
├── Helpers/
│   ├── JwtHelper.cs
│   ├── SlugHelper.cs
│   ├── PaginationHelper.cs
│   └── PasswordHelper.cs
│
└── Mappings/
    └── MappingProfile.cs
```

---

## DATABASE SCHEMA — 22 BẢNG

### Nhóm dùng chung

```
users          : id(uuid PK), full_name, email(unique), password_hash, avatar_url, is_active(bool default true), created_at, updated_at
roles          : id(uuid PK), name(unique), description
permissions    : id(uuid PK), name(unique), description
role_permissions: role_id(FK), permission_id(FK) → composite PK
user_roles     : user_id(FK), role_id(FK) → composite PK
audit_logs     : id(uuid PK), user_id(FK nullable), action, entity_type, entity_id(uuid), old_data(jsonb), new_data(jsonb), ip_address, created_at
notifications  : id(uuid PK), user_id(FK), type, title, content, is_read(bool default false), created_at
media_files    : id(uuid PK), uploaded_by(FK), file_url, file_type[image|video|document], original_name, file_size(bigint), entity_type, entity_id(uuid), created_at
```

### Đề tài 1

```
military_units  : id(uuid PK), name, code(unique), description, parent_id(FK self-ref nullable), created_at
regions         : id(uuid PK), name, type[province|district|battlefield], coordinates, parent_id(FK self-ref nullable)
historical_periods: id(uuid PK), name, year_start(int), year_end(int), description
veterans        : id(uuid PK), user_id(FK unique nullable), full_name, birth_year(int), death_year(int nullable), hometown, achievements(text), status[active|deceased|unknown] default active, created_at, updated_at, deleted_at(nullable - soft delete)
service_history : id(uuid PK), veteran_id(FK), unit_id(FK nullable), region_id(FK nullable), period_id(FK nullable), start_year(int), end_year(int nullable), role_title, note(text)
veteran_connections: id(uuid PK), veteran_id_1(FK), veteran_id_2(FK), connection_type[unit|region|period], status[pending|accepted|rejected] default pending, created_at
community_events: id(uuid PK), created_by(FK), title, description(text), event_type[meeting|commemoration|conference|social], location, region_id(FK nullable), event_date(timestamp), max_participants(int nullable), status[upcoming|ongoing|completed|cancelled] default upcoming, created_at, updated_at, deleted_at(nullable - soft delete)
event_registrations: id(uuid PK), event_id(FK), veteran_id(FK), status[registered|attended|cancelled] default registered, registered_at → unique(event_id, veteran_id)
```

### Đề tài 2

```
historical_events: id(uuid PK), period_id(FK nullable), region_id(FK nullable), title, slug(unique), overview(text), historical_context(text), key_developments(text), year_start(int), year_end(int nullable), status[draft|published] default draft, view_count(int default 0), created_at, updated_at, deleted_at(nullable - soft delete)
historical_figures: id(uuid PK), historical_event_id(FK), veteran_id(FK nullable), name, biography(text), role_in_event, created_at
articles        : id(uuid PK), author_id(FK), title, slug(unique), content(text), historical_event_id(FK nullable), community_event_id(FK nullable), status[draft|published|archived] default draft, view_count(int default 0), published_at(nullable), created_at, updated_at, deleted_at(nullable - soft delete)
tags            : id(uuid PK), name(unique), type[period|topic|location], slug(unique)
article_tags    : article_id(FK), tag_id(FK) → composite PK
historical_event_tags: historical_event_id(FK), tag_id(FK) → composite PK
```

---

## YÊU CẦU IMPLEMENT CHI TIẾT

### 1. Models (22 file)

Mỗi model cần:
- Property khớp đúng với schema trên
- Navigation properties đầy đủ cho EF Core
- Enum dùng `string` trong DB (không dùng int)

Ví dụ mẫu:

```csharp
// Models/Veteran.cs
public class Veteran
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int? BirthYear { get; set; }
    public int? DeathYear { get; set; }
    public string? Hometown { get; set; }
    public string? Achievements { get; set; }
    public string Status { get; set; } = "active"; // active|deceased|unknown
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; } // soft delete

    // Navigation
    public User? User { get; set; }
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
    public ICollection<VeteranConnection> ConnectionsAsVeteran1 { get; set; } = [];
    public ICollection<VeteranConnection> ConnectionsAsVeteran2 { get; set; } = [];
    public ICollection<EventRegistration> EventRegistrations { get; set; } = [];
    public ICollection<HistoricalFigure> HistoricalFigures { get; set; } = [];
}

// Models/MilitaryUnit.cs (self-referencing)
public class MilitaryUnit
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Code { get; set; }
    public string? Description { get; set; }
    public Guid? ParentId { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation
    public MilitaryUnit? Parent { get; set; }
    public ICollection<MilitaryUnit> Children { get; set; } = [];
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
}
```

---

### 2. Data/AppDbContext.cs

```csharp
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // Shared
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<MediaFile> MediaFiles => Set<MediaFile>();

    // DT1
    public DbSet<MilitaryUnit> MilitaryUnits => Set<MilitaryUnit>();
    public DbSet<Region> Regions => Set<Region>();
    public DbSet<HistoricalPeriod> HistoricalPeriods => Set<HistoricalPeriod>();
    public DbSet<Veteran> Veterans => Set<Veteran>();
    public DbSet<ServiceHistory> ServiceHistories => Set<ServiceHistory>();
    public DbSet<VeteranConnection> VeteranConnections => Set<VeteranConnection>();
    public DbSet<CommunityEvent> CommunityEvents => Set<CommunityEvent>();
    public DbSet<EventRegistration> EventRegistrations => Set<EventRegistration>();

    // DT2
    public DbSet<HistoricalEvent> HistoricalEvents => Set<HistoricalEvent>();
    public DbSet<HistoricalFigure> HistoricalFigures => Set<HistoricalFigure>();
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<ArticleTag> ArticleTags => Set<ArticleTag>();
    public DbSet<HistoricalEventTag> HistoricalEventTags => Set<HistoricalEventTag>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // UUID default cho tất cả bảng
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            var idProp = entity.FindProperty("Id");
            if (idProp != null && idProp.ClrType == typeof(Guid))
                idProp.SetDefaultValueSql("gen_random_uuid()");

            // CreatedAt default
            var createdAt = entity.FindProperty("CreatedAt");
            if (createdAt != null)
                createdAt.SetDefaultValueSql("now()");
        }
    }

    // Override SaveChanges để tự set UpdatedAt
    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var entry in ChangeTracker.Entries()
            .Where(e => e.State == EntityState.Modified))
        {
            var updatedAt = entry.Properties
                .FirstOrDefault(p => p.Metadata.Name == "UpdatedAt");
            if (updatedAt != null)
                updatedAt.CurrentValue = DateTime.UtcNow;
        }
        return base.SaveChangesAsync(ct);
    }
}
```

---

### 3. Configurations (bắt buộc có đủ)

Các configuration đặc biệt cần implement đúng:

```csharp
// Configurations/RolePermissionConfiguration.cs
public class RolePermissionConfiguration : IEntityTypeConfiguration<RolePermission>
{
    public void Configure(EntityTypeBuilder<RolePermission> builder)
    {
        builder.HasKey(rp => new { rp.RoleId, rp.PermissionId });
        builder.HasOne(rp => rp.Role).WithMany(r => r.RolePermissions).HasForeignKey(rp => rp.RoleId);
        builder.HasOne(rp => rp.Permission).WithMany(p => p.RolePermissions).HasForeignKey(rp => rp.PermissionId);
    }
}

// Configurations/MilitaryUnitConfiguration.cs (self-ref)
public class MilitaryUnitConfiguration : IEntityTypeConfiguration<MilitaryUnit>
{
    public void Configure(EntityTypeBuilder<MilitaryUnit> builder)
    {
        builder.HasKey(u => u.Id);
        builder.HasOne(u => u.Parent)
               .WithMany(u => u.Children)
               .HasForeignKey(u => u.ParentId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

// Configurations/RegionConfiguration.cs (self-ref)
public class RegionConfiguration : IEntityTypeConfiguration<Region>
{
    public void Configure(EntityTypeBuilder<Region> builder)
    {
        builder.HasKey(r => r.Id);
        builder.HasOne(r => r.Parent)
               .WithMany(r => r.Children)
               .HasForeignKey(r => r.ParentId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

// Configurations/VeteranConnectionConfiguration.cs (2 FK cùng bảng)
public class VeteranConnectionConfiguration : IEntityTypeConfiguration<VeteranConnection>
{
    public void Configure(EntityTypeBuilder<VeteranConnection> builder)
    {
        builder.HasKey(vc => vc.Id);
        builder.HasOne(vc => vc.Veteran1)
               .WithMany(v => v.ConnectionsAsVeteran1)
               .HasForeignKey(vc => vc.VeteranId1)
               .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(vc => vc.Veteran2)
               .WithMany(v => v.ConnectionsAsVeteran2)
               .HasForeignKey(vc => vc.VeteranId2)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

// Configurations/EventRegistrationConfiguration.cs (composite unique)
public class EventRegistrationConfiguration : IEntityTypeConfiguration<EventRegistration>
{
    public void Configure(EntityTypeBuilder<EventRegistration> builder)
    {
        builder.HasKey(er => er.Id);
        builder.HasIndex(er => new { er.EventId, er.VeteranId }).IsUnique();
    }
}

// Configurations/ArticleTagConfiguration.cs (composite PK)
public class ArticleTagConfiguration : IEntityTypeConfiguration<ArticleTag>
{
    public void Configure(EntityTypeBuilder<ArticleTag> builder)
    {
        builder.HasKey(at => new { at.ArticleId, at.TagId });
    }
}

// Configurations/HistoricalEventTagConfiguration.cs (composite PK)
public class HistoricalEventTagConfiguration : IEntityTypeConfiguration<HistoricalEventTag>
{
    public void Configure(EntityTypeBuilder<HistoricalEventTag> builder)
    {
        builder.HasKey(het => new { het.HistoricalEventId, het.TagId });
    }
}
```

---

### 4. DTOs/Common

```csharp
// DTOs/Common/ApiResponse.cs
public class ApiResponse<T>
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public List<string>? Errors { get; set; }

    public static ApiResponse<T> Ok(T data, string? message = null) =>
        new() { Success = true, Data = data, Message = message };

    public static ApiResponse<T> Fail(string message, List<string>? errors = null) =>
        new() { Success = false, Message = message, Errors = errors };
}

// DTOs/Common/PaginatedResponse.cs
public class PaginatedResponse<T>
{
    public List<T> Data { get; set; } = [];
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}

// DTOs/Common/PaginationRequest.cs
public class PaginationRequest
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? Search { get; set; }
    public string? SortBy { get; set; }
    public bool SortDesc { get; set; } = false;
}
```

---

### 5. Repositories

```csharp
// Repositories/Interfaces/IGenericRepository.cs
public interface IGenericRepository<T> where T : class
{
    Task<T?> GetByIdAsync(Guid id);
    Task<List<T>> GetAllAsync();
    Task<T> CreateAsync(T entity);
    Task<T> UpdateAsync(T entity);
    Task DeleteAsync(Guid id); // soft delete nếu có DeletedAt
    Task<bool> ExistsAsync(Guid id);
}

// Repositories/GenericRepository.cs — implement IGenericRepository
// Lưu ý: tự động filter deleted_at IS NULL nếu entity có property DeletedAt
```

Các repository đặc thù cần thêm method riêng:

```csharp
// IVeteranRepository
Task<PaginatedResponse<Veteran>> SearchAsync(VeteranSearchRequest request);
Task<List<Veteran>> GetSuggestionsAsync(Guid veteranId); // gợi ý kết nối
Task<List<Veteran>> GetForMapAsync(); // kèm tọa độ

// IHistoricalEventRepository
Task<HistoricalEvent?> GetBySlugAsync(string slug);
Task<List<HistoricalEvent>> GetRelatedAsync(Guid id); // cùng tag

// IArticleRepository
Task<Article?> GetBySlugAsync(string slug);
Task<List<Article>> GetRelatedAsync(Guid id); // cùng tag

// IVeteranConnectionRepository
Task<bool> ConnectionExistsAsync(Guid veteranId1, Guid veteranId2);

// IEventRegistrationRepository
Task<bool> IsAlreadyRegisteredAsync(Guid eventId, Guid veteranId);
```

---

### 6. Services — Business Logic

Implement đầy đủ business logic, ví dụ:

```csharp
// IAuthService
Task<ApiResponse<LoginResponse>> RegisterAsync(RegisterRequest request);
Task<ApiResponse<LoginResponse>> LoginAsync(LoginRequest request);
Task<ApiResponse<bool>> ForgotPasswordAsync(ForgotPasswordRequest request);
Task<ApiResponse<bool>> ResetPasswordAsync(ResetPasswordRequest request);
Task<ApiResponse<UserDto>> GetMeAsync(Guid userId);
Task<ApiResponse<UserDto>> UpdateMeAsync(Guid userId, UpdateUserRequest request);

// IVeteranService
Task<ApiResponse<PaginatedResponse<VeteranDto>>> SearchAsync(VeteranSearchRequest request);
Task<ApiResponse<VeteranDto>> GetByIdAsync(Guid id);
Task<ApiResponse<VeteranDto>> CreateAsync(CreateVeteranRequest request, Guid createdBy);
Task<ApiResponse<VeteranDto>> UpdateAsync(Guid id, UpdateVeteranRequest request, Guid updatedBy);
Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid deletedBy);
Task<ApiResponse<List<VeteranDto>>> GetSuggestionsAsync(Guid veteranId);
Task<ApiResponse<List<VeteranMapDto>>> GetForMapAsync();

// IDashboardService
Task<ApiResponse<Dt1DashboardDto>> GetDt1StatsAsync();
Task<ApiResponse<Dt2DashboardDto>> GetDt2StatsAsync();
```

**Logic gợi ý kết nối (quan trọng):**
```
1. Lấy tất cả service_history của veteranId
2. Tìm CCB khác có service_history trùng unit_id HOẶC region_id HOẶC period_id
3. Loại bỏ những CCB đã kết nối (bất kỳ status nào)
4. Đếm số tiêu chí trùng, sort giảm dần
5. Trả về top 10
```

---

### 7. Controllers — API Endpoints

Tất cả controller phải:
- Dùng `[ApiController]` và `[Route("api/[controller]")]`
- Trả về `ApiResponse<T>` chuẩn
- Có `[Authorize]` hoặc `[AllowAnonymous]` rõ ràng
- Có pagination cho tất cả danh sách

```csharp
// Ví dụ mẫu VeteransController
[ApiController]
[Route("api/veterans")]
[Authorize]
public class VeteransController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] VeteranSearchRequest request) { }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id) { }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] CreateVeteranRequest request) { }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin,veteran")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateVeteranRequest request) { }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(Guid id) { }

    [HttpGet("{id}/service-history")]
    [AllowAnonymous]
    public async Task<IActionResult> GetServiceHistory(Guid id) { }

    [HttpGet("map")]
    [AllowAnonymous]
    public async Task<IActionResult> GetForMap() { }

    [HttpGet("{id}/suggestions")]
    [Authorize]
    public async Task<IActionResult> GetSuggestions(Guid id) { }
}
```

**Danh sách đầy đủ endpoints:**

```
// AUTH
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/me
PUT    /api/auth/me

// USERS (admin only)
GET    /api/users                        ?page&pageSize&search
GET    /api/users/{id}
PUT    /api/users/{id}/roles
PUT    /api/users/{id}/status

// DANH MỤC (admin CRUD, public GET)
GET/POST/PUT/DELETE   /api/military-units
GET/POST/PUT/DELETE   /api/regions
GET/POST/PUT/DELETE   /api/historical-periods

// VETERANS
GET    /api/veterans                     ?page&pageSize&search&unitId&regionId&periodId&status
GET    /api/veterans/{id}
POST   /api/veterans                     [admin]
PUT    /api/veterans/{id}                [admin, veteran-own]
DELETE /api/veterans/{id}               [admin]
GET    /api/veterans/{id}/service-history
GET    /api/veterans/map
GET    /api/veterans/{id}/suggestions   [auth]

// SERVICE HISTORY
GET    /api/service-history/{veteranId}
POST   /api/service-history
PUT    /api/service-history/{id}
DELETE /api/service-history/{id}

// VETERAN CONNECTIONS
GET    /api/veteran-connections          ?veteranId&status
POST   /api/veteran-connections
PUT    /api/veteran-connections/{id}/status   body: { status: "accepted"|"rejected" }
DELETE /api/veteran-connections/{id}

// COMMUNITY EVENTS
GET    /api/community-events             ?page&pageSize&type&status&regionId
GET    /api/community-events/{id}
POST   /api/community-events            [admin]
PUT    /api/community-events/{id}       [admin]
DELETE /api/community-events/{id}       [admin]
GET    /api/community-events/{id}/registrations   [admin]
POST   /api/community-events/{id}/register        [auth]
PUT    /api/event-registrations/{id}/status       [admin]

// HISTORICAL EVENTS (DT2)
GET    /api/historical-events            ?page&pageSize&search&periodId&regionId&status
GET    /api/historical-events/{id}
GET    /api/historical-events/slug/{slug}
POST   /api/historical-events           [admin]
PUT    /api/historical-events/{id}      [admin]
DELETE /api/historical-events/{id}      [admin]
PUT    /api/historical-events/{id}/publish   [admin]
GET    /api/historical-events/{id}/figures
GET    /api/historical-events/{id}/related

// HISTORICAL FIGURES
POST   /api/historical-figures          [admin]
PUT    /api/historical-figures/{id}     [admin]
DELETE /api/historical-figures/{id}    [admin]

// ARTICLES (DT2)
GET    /api/articles                    ?page&pageSize&search&tagId&historicalEventId&status
GET    /api/articles/{id}
GET    /api/articles/slug/{slug}
POST   /api/articles                    [admin]
PUT    /api/articles/{id}               [admin]
DELETE /api/articles/{id}              [admin]
PUT    /api/articles/{id}/publish       [admin]
GET    /api/articles/{id}/related

// TAGS (DT2)
GET    /api/tags                        ?type
GET    /api/tags/{id}
POST   /api/tags                        [admin]
PUT    /api/tags/{id}                   [admin]
DELETE /api/tags/{id}                  [admin]
POST   /api/tags/article/{articleId}    body: { tagIds: [] }
POST   /api/tags/historical-event/{eventId}  body: { tagIds: [] }

// MEDIA
POST   /api/media/upload                multipart/form-data
GET    /api/media?entityType=&entityId=
DELETE /api/media/{id}                 [admin|owner]

// AUDIT LOGS (admin only)
GET    /api/audit-logs                  ?page&pageSize&entityType&userId&from&to

// DASHBOARD
GET    /api/dashboard/dt1
GET    /api/dashboard/dt2
```

---

### 8. Middleware

```csharp
// ExceptionMiddleware — bắt tất cả exception, trả về ApiResponse chuẩn
// AuditLogMiddleware — tự động ghi log khi có POST/PUT/DELETE thành công
```

---

### 9. Program.cs — cấu hình đầy đủ

```csharp
// Cần register đầy đủ:
builder.Services.AddDbContext<AppDbContext>(...);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(...);
builder.Services.AddAuthorization();
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddAutoMapper(typeof(MappingProfile));
builder.Services.AddSwaggerGen(...); // có JWT support

// Register tất cả services và repositories
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IVeteranService, VeteranService>();
// ... tất cả services và repositories

// CORS cho phép React gọi API
builder.Services.AddCors(options =>
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader()));

app.UseMiddleware<ExceptionMiddleware>();
app.UseMiddleware<AuditLogMiddleware>();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
```

---

### 10. appsettings.Development.json

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=veteran_system;Username=veteran_user;Password=veteran_pass"
  },
  "Jwt": {
    "Key": "your-super-secret-key-at-least-32-characters-long",
    "Issuer": "veteran-system-api",
    "Audience": "veteran-system-web",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  },
  "Cloudinary": {
    "CloudName": "",
    "ApiKey": "",
    "ApiSecret": ""
  }
}
```

---

## QUY TẮC BẮT BUỘC

1. **Tất cả response** trả về `ApiResponse<T>` — không trả về object trực tiếp
2. **Soft delete** cho veterans, community_events, historical_events, articles — set `deleted_at`, không xóa thật
3. **Pagination** cho tất cả endpoint GET danh sách — mặc định page=1, pageSize=20
4. **UUID** cho tất cả primary key — dùng `gen_random_uuid()` ở PostgreSQL
5. **DateTime** lưu UTC — `DateTime.UtcNow` không dùng `DateTime.Now`
6. **Enum** lưu dạng string trong DB — không dùng int
7. **Password** hash bằng BCrypt — không lưu plain text
8. **Slug** tự động generate từ title khi tạo historical_events và articles
9. **view_count** tăng mỗi khi GET by slug/id cho historical_events và articles
10. **Filter soft delete** — tất cả query phải thêm `.Where(x => x.DeletedAt == null)`

---

## THỨ TỰ IMPLEMENT

1. Models + Configurations + AppDbContext
2. Migration + tạo database
3. DTOs Common (ApiResponse, PaginatedResponse)
4. GenericRepository + các Repository
5. AuthService + AuthController (đăng ký, đăng nhập, JWT)
6. Danh mục: MilitaryUnits, Regions, HistoricalPeriods
7. Veterans + ServiceHistory
8. VeteranConnections + gợi ý kết nối
9. CommunityEvents + EventRegistrations
10. HistoricalEvents + HistoricalFigures (DT2)
11. Articles + Tags (DT2)
12. Media upload (Cloudinary)
13. Dashboard + thống kê
14. AuditLog + Middleware
15. Swagger config hoàn chỉnh

using CCB_API.Constants;
using CCB_API.Models;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Data;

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
    public DbSet<VeteranImportBatch> VeteranImportBatches => Set<VeteranImportBatch>();

    // DT1
    public DbSet<MilitaryUnit> MilitaryUnits => Set<MilitaryUnit>();
    public DbSet<Region> Regions => Set<Region>();
    public DbSet<HistoricalPeriod> HistoricalPeriods => Set<HistoricalPeriod>();
    public DbSet<Veteran> Veterans => Set<Veteran>();
    public DbSet<ServiceHistory> ServiceHistories => Set<ServiceHistory>();
    public DbSet<VeteranConnection> VeteranConnections => Set<VeteranConnection>();
    public DbSet<CommunityEvent> CommunityEvents => Set<CommunityEvent>();
    public DbSet<CommunityAppeal> CommunityAppeals => Set<CommunityAppeal>();
    public DbSet<CommunityAppealComment> CommunityAppealComments => Set<CommunityAppealComment>();
    public DbSet<EventRegistration> EventRegistrations => Set<EventRegistration>();

    // DT2
    public DbSet<HistoricalEvent> HistoricalEvents => Set<HistoricalEvent>();
    public DbSet<HistoricalFigure> HistoricalFigures => Set<HistoricalFigure>();
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<ArticleTag> ArticleTags => Set<ArticleTag>();
    public DbSet<HistoricalEventTag> HistoricalEventTags => Set<HistoricalEventTag>();
    public DbSet<CommunityPost> CommunityPosts => Set<CommunityPost>();
    public DbSet<CommunityPostComment> CommunityPostComments => Set<CommunityPostComment>();
    public DbSet<CommunityPostLike> CommunityPostLikes => Set<CommunityPostLike>();
    public DbSet<VeteranVerificationRequest> VeteranVerificationRequests => Set<VeteranVerificationRequest>();
    public DbSet<VeteranMemoryAlbum> VeteranMemoryAlbums => Set<VeteranMemoryAlbum>();
    public DbSet<VeteranMemoryPhoto> VeteranMemoryPhotos => Set<VeteranMemoryPhoto>();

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

        // Column type mappings for jsonb
        modelBuilder.Entity<AuditLog>(b =>
        {
            b.Property(a => a.OldData).HasColumnType("jsonb");
            b.Property(a => a.NewData).HasColumnType("jsonb");
        });

        // ============================================================
        // SEED DATA
        // ============================================================

        // --- Fixed GUIDs ---
        var adminRoleId = Guid.Parse("a1b2c3d4-e5f6-7890-abcd-ef1234567890");
        var veteranRoleId = Guid.Parse("b2c3d4e5-f6a7-8901-bcde-f12345678901");
        var userRoleId = Guid.Parse("c3d4e5f6-a7b8-9012-cdef-123456789012");

        var pManageVeterans = Guid.Parse("d4e5f6a7-b8c9-0123-def0-234567890123");
        var pCreateEvent = Guid.Parse("e5f6a7b8-c9d0-1234-ef01-345678901234");
        var pPublishArticle = Guid.Parse("f6a7b8c9-d0e1-2345-f012-456789012345");
        var pManageUsers = Guid.Parse("a7b8c9d0-e1f2-3456-0123-567890123456");
        var pViewAuditLogs = Guid.Parse("b8c9d0e1-f2a3-4567-1234-678901234567");

        var adminUserId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var veteranUserId = Guid.Parse("22222222-2222-2222-2222-222222222222");
        var normalUserId = Guid.Parse("33333333-3333-3333-3333-333333333333");

        // Mật khẩu mặc định: "123456"
        var defaultPasswordHash = "$2a$12$Tm3k2iPaKIH796Il0k0wE.iRr.Vso2nMvG2rvj56tuChHhSHTmagy";

        // --- Roles ---
        modelBuilder.Entity<Role>().HasData(
            new Role { Id = adminRoleId, Name = "admin", Description = "Quản trị viên hệ thống" },
            new Role { Id = veteranRoleId, Name = "veteran", Description = "Cựu chiến binh" },
            new Role { Id = userRoleId, Name = "user", Description = "Người dùng thông thường" }
        );

        // --- Permissions ---
        modelBuilder.Entity<Permission>().HasData(
            new Permission { Id = pManageVeterans, Name = "manage_veterans", Description = "Quản lý thông tin CCB" },
            new Permission { Id = pCreateEvent, Name = "create_event", Description = "Tạo sự kiện cộng đồng" },
            new Permission { Id = pPublishArticle, Name = "publish_article", Description = "Xuất bản bài viết" },
            new Permission { Id = pManageUsers, Name = "manage_users", Description = "Quản lý người dùng" },
            new Permission { Id = pViewAuditLogs, Name = "view_audit_logs", Description = "Xem nhật ký hệ thống" }
        );

        // --- RolePermissions (admin có tất cả quyền) ---
        modelBuilder.Entity<RolePermission>().HasData(
            new RolePermission { RoleId = adminRoleId, PermissionId = pManageVeterans },
            new RolePermission { RoleId = adminRoleId, PermissionId = pCreateEvent },
            new RolePermission { RoleId = adminRoleId, PermissionId = pPublishArticle },
            new RolePermission { RoleId = adminRoleId, PermissionId = pManageUsers },
            new RolePermission { RoleId = adminRoleId, PermissionId = pViewAuditLogs },
            new RolePermission { RoleId = veteranRoleId, PermissionId = pCreateEvent }
        );

        // --- Users (3 tài khoản mặc định, mật khẩu: 123456) ---
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = adminUserId,
                FullName = "Admin Hệ Thống",
                Email = "admin@ccb.vn",
                PasswordHash = defaultPasswordHash,
                IsActive = true,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = veteranUserId,
                FullName = "Nguyễn Văn Cựu Binh",
                Email = "veteran@ccb.vn",
                VerificationStatus = UserVerificationStatus.Verified,
                PasswordHash = defaultPasswordHash,
                IsActive = true,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = normalUserId,
                FullName = "Trần Thị Người Dùng",
                Email = "user@ccb.vn",
                PasswordHash = defaultPasswordHash,
                IsActive = true,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // --- UserRoles ---
        modelBuilder.Entity<UserRole>().HasData(
            new UserRole { UserId = adminUserId, RoleId = adminRoleId },
            new UserRole { UserId = veteranUserId, RoleId = veteranRoleId },
            new UserRole { UserId = normalUserId, RoleId = userRoleId }
        );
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

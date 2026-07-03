namespace CCB_API.Models;

public class User
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? NationalId { get; set; }
    public string? Phone { get; set; }
    public bool MustChangePassword { get; set; }
    public string VerificationStatus { get; set; } = "none";
    public string PasswordHash { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public string PreferredLanguage { get; set; } = "vi";
    public string PreferredTheme { get; set; } = "system";
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation
    public ICollection<UserRole> UserRoles { get; set; } = [];
    public ICollection<AuditLog> AuditLogs { get; set; } = [];
    public ICollection<Notification> Notifications { get; set; } = [];
    public ICollection<MediaFile> MediaFiles { get; set; } = [];
    public Veteran? Veteran { get; set; }
    public ICollection<CommunityEvent> CreatedEvents { get; set; } = [];
    public ICollection<Article> Articles { get; set; } = [];
    public ICollection<CommunityAppeal> CommunityAppeals { get; set; } = [];
    public ICollection<CommunityAppealComment> CommunityAppealComments { get; set; } = [];
    public ICollection<CommunityPost> CommunityPosts { get; set; } = [];
    public ICollection<CommunityPostComment> CommunityPostComments { get; set; } = [];
    public ICollection<CommunityPostLike> CommunityPostLikes { get; set; } = [];
    public ICollection<EventRegistration> EventRegistrations { get; set; } = [];
}

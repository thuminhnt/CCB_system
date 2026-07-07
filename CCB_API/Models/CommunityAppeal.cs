namespace CCB_API.Models;

public class CommunityAppeal
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? Excerpt { get; set; }
    public string? ImageUrl { get; set; }
    public string AppealType { get; set; } = "community_activity"; // charity|community_activity
    public string? OrganizationName { get; set; }
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? BankImageUrl { get; set; }
    public string? TransferNote { get; set; }
    public string? ContactPhone { get; set; }
    public string? ContactEmail { get; set; }
    public DateTime? Deadline { get; set; }
    public string Status { get; set; } = "draft"; // draft|published|archived
    public int ViewCount { get; set; }
    public int CommentCount { get; set; }
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public User Author { get; set; } = null!;
    public ICollection<CommunityAppealComment> Comments { get; set; } = [];
}

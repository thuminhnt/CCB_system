namespace CCB_API.DTOs.CommunityAppeals;

public class CommunityAppealDto
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? Excerpt { get; set; }
    public string? ImageUrl { get; set; }
    public string AppealType { get; set; } = string.Empty;
    public string? OrganizationName { get; set; }
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? BankImageUrl { get; set; }
    public string? TransferNote { get; set; }
    public string? ContactPhone { get; set; }
    public string? ContactEmail { get; set; }
    public DateTime? Deadline { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ViewCount { get; set; }
    public int CommentCount { get; set; }
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

namespace CCB_API.DTOs.CommunityAppeals;

public class CommunityAppealCommentDto
{
    public Guid Id { get; set; }
    public Guid AppealId { get; set; }
    public Guid AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string? AuthorAvatarUrl { get; set; }
    public bool AuthorIsVeteran { get; set; }
    public bool AuthorIsVerified { get; set; }
    public Guid? AuthorVeteranId { get; set; }
    public string Content { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
    public DateTime CreatedAt { get; set; }
}

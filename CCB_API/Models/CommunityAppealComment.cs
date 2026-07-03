namespace CCB_API.Models;

public class CommunityAppealComment
{
    public Guid Id { get; set; }
    public Guid AppealId { get; set; }
    public Guid AuthorId { get; set; }
    public string Content { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CommunityAppeal Appeal { get; set; } = null!;
    public User Author { get; set; } = null!;
    public CommunityAppealComment? ParentComment { get; set; }
}

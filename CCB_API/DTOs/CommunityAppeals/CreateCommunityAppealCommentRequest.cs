namespace CCB_API.DTOs.CommunityAppeals;

public class CreateCommunityAppealCommentRequest
{
    public string Content { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
}

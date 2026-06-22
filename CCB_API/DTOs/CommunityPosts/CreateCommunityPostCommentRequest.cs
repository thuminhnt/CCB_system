namespace CCB_API.DTOs.CommunityPosts;

public class CreateCommunityPostCommentRequest
{
    public string Content { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
}

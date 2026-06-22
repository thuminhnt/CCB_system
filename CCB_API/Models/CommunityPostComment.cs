namespace CCB_API.Models;

public class CommunityPostComment
{
    public Guid Id { get; set; }
    public Guid PostId { get; set; }
    public Guid AuthorId { get; set; }
    public string Content { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CommunityPost Post { get; set; } = null!;
    public User Author { get; set; } = null!;
    public CommunityPostComment? ParentComment { get; set; }
}

namespace CCB_API.Models;

public class CommunityPost
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string Status { get; set; } = "published"; // published|hidden
    public int LikeCount { get; set; }
    public int CommentCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public User Author { get; set; } = null!;
    public ICollection<CommunityPostComment> Comments { get; set; } = [];
    public ICollection<CommunityPostLike> Likes { get; set; } = [];
}

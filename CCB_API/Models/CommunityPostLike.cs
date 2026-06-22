namespace CCB_API.Models;

public class CommunityPostLike
{
    public Guid PostId { get; set; }
    public Guid UserId { get; set; }
    public DateTime CreatedAt { get; set; }

    public CommunityPost Post { get; set; } = null!;
    public User User { get; set; } = null!;
}

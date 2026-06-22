namespace CCB_API.DTOs.CommunityPosts;

public class CreateCommunityPostRequest
{
    public string Content { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
}

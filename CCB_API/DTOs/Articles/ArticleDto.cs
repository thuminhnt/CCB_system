namespace CCB_API.DTOs.Articles;

public class ArticleDto
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public Guid? HistoricalEventId { get; set; }
    public string? HistoricalEventTitle { get; set; }
    public string? HistoricalEventSlug { get; set; }
    public Guid? CommunityEventId { get; set; }
    public string? CommunityEventTitle { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public int FeaturedOrder { get; set; }
    public string? Excerpt { get; set; }
    public int ViewCount { get; set; }
    public DateTime? PublishedAt { get; set; }
    public List<string> Tags { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

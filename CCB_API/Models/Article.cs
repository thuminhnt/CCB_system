namespace CCB_API.Models;

public class Article
{
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public Guid? HistoricalEventId { get; set; }
    public Guid? CommunityEventId { get; set; }
    public string Status { get; set; } = "draft"; // draft|published|archived
    public bool IsFeatured { get; set; }
    public int FeaturedOrder { get; set; }
    public string? Excerpt { get; set; }
    public int ViewCount { get; set; } = 0;
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; } // soft delete

    // Navigation
    public User Author { get; set; } = null!;
    public HistoricalEvent? HistoricalEvent { get; set; }
    public CommunityEvent? CommunityEvent { get; set; }
    public ICollection<ArticleTag> ArticleTags { get; set; } = [];
}

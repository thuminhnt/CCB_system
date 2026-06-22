namespace CCB_API.DTOs.Articles;

public class UpdateArticleRequest
{
    public string? Title { get; set; }
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public Guid? HistoricalEventId { get; set; }
    public Guid? CommunityEventId { get; set; }
    public List<Guid>? TagIds { get; set; }
    public string? Status { get; set; }
    public string? Excerpt { get; set; }
    public bool? IsFeatured { get; set; }
    public int? FeaturedOrder { get; set; }
}

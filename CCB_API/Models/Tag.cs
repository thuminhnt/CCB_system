namespace CCB_API.Models;

public class Tag
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // period|topic|location
    public string Slug { get; set; } = string.Empty;

    // Navigation
    public ICollection<ArticleTag> ArticleTags { get; set; } = [];
    public ICollection<HistoricalEventTag> HistoricalEventTags { get; set; } = [];
}

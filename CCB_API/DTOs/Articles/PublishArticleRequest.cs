namespace CCB_API.DTOs.Articles;

public class PublishArticleRequest
{
    /// <summary>UTC instant. If omitted or in the past, publish immediately.</summary>
    public DateTime? PublishAt { get; set; }
}

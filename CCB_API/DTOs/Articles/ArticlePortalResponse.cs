namespace CCB_API.DTOs.Articles;

public class ArticlePortalResponse
{
    public ArticleDto? Featured { get; set; }
    public List<ArticleDto> Items { get; set; } = [];
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

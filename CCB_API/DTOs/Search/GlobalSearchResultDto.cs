namespace CCB_API.DTOs.Search;

public class GlobalSearchResultDto
{
    public List<SearchItemDto> Veterans { get; set; } = [];
    public List<SearchItemDto> CommunityEvents { get; set; } = [];
    public List<SearchItemDto> HistoricalEvents { get; set; } = [];
    public List<SearchItemDto> Articles { get; set; } = [];
}

public class SearchItemDto
{
    public string Type { get; set; } = string.Empty; // veteran|community_event|historical_event|article
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public string? Slug { get; set; }
    public string? ImageUrl { get; set; }
}

public class SearchSuggestResultDto
{
    public List<SearchItemDto> Items { get; set; } = [];
}

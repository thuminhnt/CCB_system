namespace CCB_API.DTOs.HistoricalEvents;

public class HistoricalEventDto
{
    public Guid Id { get; set; }
    public Guid? PeriodId { get; set; }
    public string? PeriodName { get; set; }
    public Guid? RegionId { get; set; }
    public string? RegionName { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Overview { get; set; }
    public string? HistoricalContext { get; set; }
    public string? KeyDevelopments { get; set; }
    public string? ImageUrl { get; set; }
    public int YearStart { get; set; }
    public int? YearEnd { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ViewCount { get; set; }
    public List<string> Tags { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

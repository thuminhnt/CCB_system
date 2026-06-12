namespace CCB_API.Models;

public class HistoricalEvent
{
    public Guid Id { get; set; }
    public Guid? PeriodId { get; set; }
    public Guid? RegionId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Overview { get; set; }
    public string? HistoricalContext { get; set; }
    public string? KeyDevelopments { get; set; }
    public string? ImageUrl { get; set; }
    public int YearStart { get; set; }
    public int? YearEnd { get; set; }
    public string Status { get; set; } = "draft"; // draft|published
    public int ViewCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; } // soft delete

    // Navigation
    public HistoricalPeriod? Period { get; set; }
    public Region? Region { get; set; }
    public ICollection<HistoricalFigure> HistoricalFigures { get; set; } = [];
    public ICollection<HistoricalEventTag> HistoricalEventTags { get; set; } = [];
}

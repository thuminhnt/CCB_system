namespace CCB_API.DTOs.HistoricalEvents;

public class CreateHistoricalEventRequest
{
    public Guid? PeriodId { get; set; }
    public Guid? RegionId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Overview { get; set; }
    public string? HistoricalContext { get; set; }
    public string? KeyDevelopments { get; set; }
    public string? ImageUrl { get; set; }
    public int YearStart { get; set; }
    public int? YearEnd { get; set; }
    public List<Guid>? TagIds { get; set; }
}

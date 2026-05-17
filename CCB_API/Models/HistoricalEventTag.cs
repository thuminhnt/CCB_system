namespace CCB_API.Models;

public class HistoricalEventTag
{
    public Guid HistoricalEventId { get; set; }
    public Guid TagId { get; set; }

    // Navigation
    public HistoricalEvent HistoricalEvent { get; set; } = null!;
    public Tag Tag { get; set; } = null!;
}

namespace CCB_API.Models;

public class HistoricalPeriod
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int YearStart { get; set; }
    public int YearEnd { get; set; }
    public string? Description { get; set; }

    // Navigation
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
    public ICollection<HistoricalEvent> HistoricalEvents { get; set; } = [];
}

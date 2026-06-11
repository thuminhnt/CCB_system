namespace CCB_API.Models;

public class HistoricalFigure
{
    public Guid Id { get; set; }
    public Guid HistoricalEventId { get; set; }
    public Guid? VeteranId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Biography { get; set; }
    public string? RoleInEvent { get; set; }
    public string? ImageUrl { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation
    public HistoricalEvent HistoricalEvent { get; set; } = null!;
    public Veteran? Veteran { get; set; }
}

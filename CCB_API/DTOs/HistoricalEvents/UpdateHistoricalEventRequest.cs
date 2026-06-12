namespace CCB_API.DTOs.HistoricalEvents;

public class UpdateHistoricalEventRequest
{
    public Guid? PeriodId { get; set; }
    public Guid? RegionId { get; set; }
    public string? Title { get; set; }
    public string? Overview { get; set; }
    public string? HistoricalContext { get; set; }
    public string? KeyDevelopments { get; set; }
    public string? ImageUrl { get; set; }
    public int? YearStart { get; set; }
    public int? YearEnd { get; set; }
    public List<Guid>? TagIds { get; set; }
}

public class HistoricalFigureDto
{
    public Guid Id { get; set; }
    public Guid HistoricalEventId { get; set; }
    public string? EventTitle { get; set; }
    public string? EventSlug { get; set; }
    public Guid? VeteranId { get; set; }
    public string? VeteranName { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Biography { get; set; }
    public string? RoleInEvent { get; set; }
    public string? ImageUrl { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateHistoricalFigureRequest
{
    public Guid HistoricalEventId { get; set; }
    public Guid? VeteranId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Biography { get; set; }
    public string? RoleInEvent { get; set; }
    public string? ImageUrl { get; set; }
}

public class UpdateHistoricalFigureRequest
{
    public Guid? VeteranId { get; set; }
    public string? Name { get; set; }
    public string? Biography { get; set; }
    public string? RoleInEvent { get; set; }
    public string? ImageUrl { get; set; }
}

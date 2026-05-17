namespace CCB_API.Models;

public class ServiceHistory
{
    public Guid Id { get; set; }
    public Guid VeteranId { get; set; }
    public Guid? UnitId { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? PeriodId { get; set; }
    public int StartYear { get; set; }
    public int? EndYear { get; set; }
    public string? RoleTitle { get; set; }
    public string? Note { get; set; }

    // Navigation
    public Veteran Veteran { get; set; } = null!;
    public MilitaryUnit? Unit { get; set; }
    public Region? Region { get; set; }
    public HistoricalPeriod? Period { get; set; }
}

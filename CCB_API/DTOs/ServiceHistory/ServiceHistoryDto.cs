namespace CCB_API.DTOs.ServiceHistory;

public class ServiceHistoryDto
{
    public Guid Id { get; set; }
    public Guid VeteranId { get; set; }
    public Guid? UnitId { get; set; }
    public string? UnitName { get; set; }
    public Guid? RegionId { get; set; }
    public string? RegionName { get; set; }
    public Guid? PeriodId { get; set; }
    public string? PeriodName { get; set; }
    public int StartYear { get; set; }
    public int? EndYear { get; set; }
    public string? RoleTitle { get; set; }
    public string? Note { get; set; }
}

namespace CCB_API.DTOs.ServiceHistory;

public class CreateServiceHistoryRequest
{
    public Guid VeteranId { get; set; }
    public Guid? UnitId { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? PeriodId { get; set; }
    public int StartYear { get; set; }
    public int? EndYear { get; set; }
    public string? RoleTitle { get; set; }
    public string? Note { get; set; }
}

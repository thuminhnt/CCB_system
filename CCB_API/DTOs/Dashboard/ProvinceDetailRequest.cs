namespace CCB_API.DTOs.Dashboard;

public class ProvinceDetailRequest
{
    public string Metric { get; set; } = "hometown";
    public Guid RegionId { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? Search { get; set; }
    public Guid? UnitId { get; set; }
    public string? Status { get; set; }
    public DateTime? EventDate { get; set; }
}

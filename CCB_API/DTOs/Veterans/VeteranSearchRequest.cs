using CCB_API.DTOs.Common;

namespace CCB_API.DTOs.Veterans;

public class VeteranSearchRequest : PaginationRequest
{
    public Guid? UnitId { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? PeriodId { get; set; }
    public string? Status { get; set; }
}

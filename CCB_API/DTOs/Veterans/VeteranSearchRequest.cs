using CCB_API.DTOs.Common;

namespace CCB_API.DTOs.Veterans;

public class VeteranSearchRequest : PaginationRequest
{
    public Guid? UnitId { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? HometownRegionId { get; set; }
    public Guid? PeriodId { get; set; }
    public string? Status { get; set; }
    public Guid? SameAsVeteranId { get; set; }
    public bool SameUnit { get; set; }
    public bool SameRegion { get; set; }
    public bool SamePeriod { get; set; }
    public bool IncludeServiceSummary { get; set; }
}

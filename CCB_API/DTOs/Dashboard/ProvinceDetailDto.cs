namespace CCB_API.DTOs.Dashboard;

public class ProvinceDetailDto
{
    public string Metric { get; set; } = "hometown";
    public Guid RegionId { get; set; }
    public string RegionName { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public List<ProvinceDetailVeteranDto> Veterans { get; set; } = [];
    public List<ProvinceDetailEventDto> Events { get; set; } = [];
    public List<ProvinceDetailUnitOptionDto> AvailableUnits { get; set; } = [];
}

public class ProvinceDetailVeteranDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Hometown { get; set; }
    public string Status { get; set; } = "active";
    public string? Email { get; set; }
    public List<ProvinceDetailServiceRecordDto> ServiceRecords { get; set; } = [];
}

public class ProvinceDetailServiceRecordDto
{
    public Guid Id { get; set; }
    public string? UnitName { get; set; }
    public string? RegionName { get; set; }
    public string? PeriodName { get; set; }
    public int StartYear { get; set; }
    public int? EndYear { get; set; }
    public string? RoleTitle { get; set; }
}

public class ProvinceDetailEventDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public string? Location { get; set; }
    public string? RegionName { get; set; }
    public string EventType { get; set; } = string.Empty;
    public int CurrentParticipants { get; set; }
}

public class ProvinceDetailUnitOptionDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

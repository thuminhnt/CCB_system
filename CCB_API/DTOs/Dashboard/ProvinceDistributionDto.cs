namespace CCB_API.DTOs.Dashboard;

public class ProvinceDistributionItemDto
{
    public Guid RegionId { get; set; }
    public string RegionName { get; set; } = string.Empty;
    public string? Coordinates { get; set; }
    public int Count { get; set; }
}

public class ProvinceDistributionDto
{
    public string Metric { get; set; } = string.Empty;
    public List<ProvinceDistributionItemDto> Items { get; set; } = [];
}

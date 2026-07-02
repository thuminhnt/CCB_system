namespace CCB_API.DTOs.Veterans;

public class VeteranDto
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int? BirthYear { get; set; }
    public int? DeathYear { get; set; }
    public string? Hometown { get; set; }
    public string? Achievements { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string? Email { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public VeteranServiceSummaryDto? ServiceSummary { get; set; }
}

public class VeteranServiceSummaryDto
{
    public string? UnitsLabel { get; set; }
    public string? RegionsLabel { get; set; }
    public string? PeriodsLabel { get; set; }
}

/// <summary>
/// Veteran gợi ý kết nối kèm điểm khớp và các trường thông tin trùng khớp
/// (unit/region/period/hometown) để hiển thị lý do gợi ý.
/// </summary>
public class VeteranSuggestionDto : VeteranDto
{
    public int MatchScore { get; set; }
    public List<string> MatchedFields { get; set; } = [];
}

public class VeteranMapDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Hometown { get; set; }
    public string Status { get; set; } = string.Empty;
    public List<VeteranRegionDto> Regions { get; set; } = [];
}

public class VeteranRegionDto
{
    public Guid RegionId { get; set; }
    public string RegionName { get; set; } = string.Empty;
    public string? Coordinates { get; set; }
}

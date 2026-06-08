namespace CCB_API.DTOs.Users;

public class VeteranImportResultDto
{
    public Guid BatchId { get; set; }
    public int TotalRows { get; set; }
    public int SuccessCount { get; set; }
    public int FailedCount { get; set; }
    public int SkippedCount { get; set; }
    public List<VeteranImportRowResultDto> Rows { get; set; } = [];
}

public class VeteranImportRowResultDto
{
    public int RowNumber { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? NationalId { get; set; }
    public string? Username { get; set; }
    public string? GeneratedPassword { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? ErrorCode { get; set; }
    public string? MessageKey { get; set; }
}

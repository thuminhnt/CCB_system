namespace CCB_API.DTOs.Common;

public class ApiErrorDetail
{
    public string Code { get; set; } = string.Empty;
    public string MessageKey { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public Dictionary<string, object>? Params { get; set; }
}

namespace CCB_API.DTOs.Common;

public class ValidationFieldError
{
    public string Field { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string MessageKey { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

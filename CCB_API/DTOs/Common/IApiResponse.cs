namespace CCB_API.DTOs.Common;

public interface IApiResponse
{
    bool Success { get; }
    string? Message { get; set; }
    ApiErrorDetail? Error { get; set; }
    string? TraceId { get; set; }
}

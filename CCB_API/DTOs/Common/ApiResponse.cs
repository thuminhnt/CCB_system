using CCB_API.Helpers;

namespace CCB_API.DTOs.Common;

public class ApiResponse<T> : IApiResponse
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public string? MessageKey { get; set; }
    public List<string>? Errors { get; set; }
    public List<ValidationFieldError>? ValidationErrors { get; set; }
    public ApiErrorDetail? Error { get; set; }
    public string? TraceId { get; set; }

    public static ApiResponse<T> Ok(T data, string? message = null, string? messageKey = null) =>
        new() { Success = true, Data = data, Message = message, MessageKey = messageKey };

    public static ApiResponse<T> Ok(T data, ApiMessage successMessage) =>
        Ok(data, successMessage.Text, successMessage.Key);

    public static ApiResponse<T> Fail(
        ApiErrorDetail error,
        List<string>? errors = null,
        List<ValidationFieldError>? validationErrors = null) =>
        new()
        {
            Success = false,
            Data = default,
            Message = error.Message,
            MessageKey = error.MessageKey,
            Error = error,
            Errors = errors,
            ValidationErrors = validationErrors
        };

    [Obsolete("Use Fail(ApiErrorDetail) or ApiErrors.* helpers for i18n messageKey support.")]
    public static ApiResponse<T> Fail(string message, List<string>? errors = null) =>
        Fail(ApiErrors.FromLegacyMessage(message), errors);
}

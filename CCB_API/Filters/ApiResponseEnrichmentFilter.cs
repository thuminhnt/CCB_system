using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace CCB_API.Filters;

/// <summary>
/// Adds traceId and normalizes legacy error responses to code/messageKey schema.
/// </summary>
public class ApiResponseEnrichmentFilter : IAsyncResultFilter
{
    public async Task OnResultExecutionAsync(ResultExecutingContext context, ResultExecutionDelegate next)
    {
        if (context.Result is ObjectResult { Value: not null } objectResult)
        {
            Enrich(objectResult.Value, context.HttpContext.TraceIdentifier);
        }

        await next();
    }

    private static void Enrich(object value, string traceId)
    {
        var type = value.GetType();
        if (!type.IsGenericType || type.GetGenericTypeDefinition() != typeof(ApiResponse<>))
            return;

        var success = (bool)(type.GetProperty(nameof(ApiResponse<object>.Success))!.GetValue(value) ?? false);
        var error = type.GetProperty(nameof(ApiResponse<object>.Error))!.GetValue(value) as ApiErrorDetail;
        var message = type.GetProperty(nameof(ApiResponse<object>.Message))!.GetValue(value) as string;

        type.GetProperty(nameof(ApiResponse<object>.TraceId))!.SetValue(value, traceId);

        if (!success && error is null && !string.IsNullOrWhiteSpace(message))
        {
            var mapped = ApiErrors.FromLegacyMessage(message);
            type.GetProperty(nameof(ApiResponse<object>.Error))!.SetValue(value, mapped);
            type.GetProperty(nameof(ApiResponse<object>.Message))!.SetValue(value, mapped.Message);
        }
    }
}

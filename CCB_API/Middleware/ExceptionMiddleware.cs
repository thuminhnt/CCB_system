using System.Net;
using System.Text.Json;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception occurred.");
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var mappedError = exception is DbUpdateException dbEx
            ? DbExceptionHelper.MapToApiError(dbEx)
            : DbExceptionHelper.MapToApiError(exception);

        ApiErrorDetail error;
        int statusCode;

        if (mappedError is not null)
        {
            error = mappedError;
            statusCode = mappedError.Code switch
            {
                Constants.ErrorCodes.ForeignKeyConflict => (int)HttpStatusCode.Conflict,
                Constants.ErrorCodes.UniqueConflict => (int)HttpStatusCode.Conflict,
                _ => (int)HttpStatusCode.BadRequest
            };
        }
        else
        {
            error = ApiErrors.InternalServer();
            statusCode = (int)HttpStatusCode.InternalServerError;
        }

        context.Response.StatusCode = statusCode;

        var response = ApiResponse<object>.Fail(
            error,
            statusCode == (int)HttpStatusCode.InternalServerError
                ? new List<string> { exception.Message }
                : null);
        response.TraceId = context.TraceIdentifier;

        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
        var json = JsonSerializer.Serialize(response, options);
        await context.Response.WriteAsync(json);
    }
}

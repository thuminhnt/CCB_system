using System.Security.Claims;
using CCB_API.Services.Interfaces;

namespace CCB_API.Middleware;

public class AuditLogMiddleware
{
    private readonly RequestDelegate _next;

    public AuditLogMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, IAuditLogService auditLogService)
    {
        await _next(context);

        // Only log successful POST/PUT/DELETE
        var method = context.Request.Method;
        if ((method == "POST" || method == "PUT" || method == "DELETE") &&
            context.Response.StatusCode >= 200 && context.Response.StatusCode < 300)
        {
            var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userIdGuid = userId != null ? Guid.Parse(userId) : (Guid?)null;
            var path = context.Request.Path.Value ?? "";
            var ipAddress = context.Connection.RemoteIpAddress?.ToString();

            // Extract entity type from path: /api/{entityType}/...
            var segments = path.Split('/', StringSplitOptions.RemoveEmptyEntries);
            var entityType = segments.Length >= 2 ? segments[1] : "unknown";

            await auditLogService.LogAsync(
                userIdGuid,
                method,
                entityType,
                null,
                null,
                null,
                ipAddress
            );
        }
    }
}

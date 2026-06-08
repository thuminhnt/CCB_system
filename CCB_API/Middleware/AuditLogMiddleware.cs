using System.Security.Claims;
using CCB_API.Services.Interfaces;

namespace CCB_API.Middleware;

public class AuditLogMiddleware
{
    private const int MaxBodyLength = 8000;

    // Entity types whose request bodies may contain secrets and must never be persisted.
    private static readonly HashSet<string> SensitiveEntityTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "auth", "users", "veteran-import"
    };

    private readonly RequestDelegate _next;

    public AuditLogMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, IAuditLogService auditLogService)
    {
        var method = context.Request.Method;
        var isMutation = method is "POST" or "PUT" or "DELETE";

        var path = context.Request.Path.Value ?? "";
        var segments = path.Split('/', StringSplitOptions.RemoveEmptyEntries);
        var entityType = segments.Length >= 2 ? segments[1] : "unknown";

        string? requestBody = null;
        if (isMutation && method != "DELETE" && !SensitiveEntityTypes.Contains(entityType))
            requestBody = await ReadRequestBodyAsync(context.Request);

        await _next(context);

        if (!isMutation ||
            context.Response.StatusCode < 200 || context.Response.StatusCode >= 300)
            return;

        var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userIdGuid = userId != null ? Guid.Parse(userId) : (Guid?)null;
        var ipAddress = context.Connection.RemoteIpAddress?.ToString();
        var entityId = ResolveEntityId(context);

        await auditLogService.LogAsync(
            userIdGuid,
            MapAction(method),
            entityType,
            entityId,
            null,
            requestBody,
            ipAddress);
    }

    private static async Task<string?> ReadRequestBodyAsync(HttpRequest request)
    {
        if (request.ContentLength is null or 0)
            return null;

        if (request.HasFormContentType)
            return null; // skip multipart/file uploads

        request.EnableBuffering();
        request.Body.Position = 0;
        using var reader = new StreamReader(request.Body, leaveOpen: true);
        var body = await reader.ReadToEndAsync();
        request.Body.Position = 0;

        if (string.IsNullOrWhiteSpace(body)) return null;
        return body.Length > MaxBodyLength ? body[..MaxBodyLength] : body;
    }

    private static Guid? ResolveEntityId(HttpContext context)
    {
        if (context.Request.RouteValues.TryGetValue("id", out var idValue) &&
            Guid.TryParse(idValue?.ToString(), out var id))
            return id;
        return null;
    }

    private static string MapAction(string method) => method switch
    {
        "POST" => "create",
        "PUT" => "update",
        "DELETE" => "delete",
        _ => method.ToLowerInvariant()
    };
}

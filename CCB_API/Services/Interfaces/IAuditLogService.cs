using CCB_API.DTOs.Common;

namespace CCB_API.Services.Interfaces;

public interface IAuditLogService
{
    Task LogAsync(Guid? userId, string action, string entityType, Guid? entityId, string? oldData, string? newData, string? ipAddress);
    Task<ApiResponse<PaginatedResponse<AuditLogDto>>> GetAllAsync(int page, int pageSize, string? entityType, Guid? userId, DateTime? from, DateTime? to);
}

public class AuditLogDto
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string? UserName { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public Guid? EntityId { get; set; }
    public string? OldData { get; set; }
    public string? NewData { get; set; }
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; }
}

using CCB_API.DTOs.Common;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class AuditLogService : IAuditLogService
{
    private readonly IAuditLogRepository _repo;

    public AuditLogService(IAuditLogRepository repo)
    {
        _repo = repo;
    }

    public async Task LogAsync(Guid? userId, string action, string entityType, Guid? entityId, string? oldData, string? newData, string? ipAddress)
    {
        var log = new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            OldData = oldData,
            NewData = newData,
            IpAddress = ipAddress,
            CreatedAt = DateTime.UtcNow
        };

        await _repo.CreateAsync(log);
    }

    public async Task<ApiResponse<PaginatedResponse<AuditLogDto>>> GetAllAsync(int page, int pageSize, string? entityType, Guid? userId, DateTime? from, DateTime? to)
    {
        var logs = await _repo.SearchAsync(entityType, userId, from, to, page, pageSize);
        var total = await _repo.CountAsync(entityType, userId, from, to);

        var dtos = logs.Select(l => new AuditLogDto
        {
            Id = l.Id,
            UserId = l.UserId,
            UserName = l.User?.FullName,
            Action = l.Action,
            EntityType = l.EntityType,
            EntityId = l.EntityId,
            OldData = l.OldData,
            NewData = l.NewData,
            IpAddress = l.IpAddress,
            CreatedAt = l.CreatedAt
        }).ToList();

        var result = new PaginatedResponse<AuditLogDto>
        {
            Data = dtos,
            Total = total,
            Page = page,
            PageSize = pageSize
        };

        return ApiResponse<PaginatedResponse<AuditLogDto>>.Ok(result);
    }
}

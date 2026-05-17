using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IAuditLogRepository : IGenericRepository<AuditLog>
{
    Task<List<AuditLog>> SearchAsync(string? entityType, Guid? userId, DateTime? from, DateTime? to, int page, int pageSize);
    Task<int> CountAsync(string? entityType, Guid? userId, DateTime? from, DateTime? to);
}

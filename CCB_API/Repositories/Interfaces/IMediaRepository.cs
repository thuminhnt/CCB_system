using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IMediaRepository : IGenericRepository<MediaFile>
{
    Task<List<MediaFile>> GetByEntityAsync(string? entityType, Guid? entityId);
    Task<(List<MediaFile> Items, int Total)> SearchAdminAsync(
        int page,
        int pageSize,
        string? search,
        string? entityType);
}

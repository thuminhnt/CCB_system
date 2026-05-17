using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IMediaRepository : IGenericRepository<MediaFile>
{
    Task<List<MediaFile>> GetByEntityAsync(string? entityType, Guid? entityId);
}

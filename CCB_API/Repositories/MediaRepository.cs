using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class MediaRepository : GenericRepository<MediaFile>, IMediaRepository
{
    public MediaRepository(AppDbContext context) : base(context) { }

    public async Task<List<MediaFile>> GetByEntityAsync(string? entityType, Guid? entityId)
    {
        var query = _dbSet.Include(m => m.Uploader).AsQueryable();

        if (!string.IsNullOrWhiteSpace(entityType))
            query = query.Where(m => m.EntityType == entityType);

        if (entityId.HasValue)
            query = query.Where(m => m.EntityId == entityId);

        return await query.OrderByDescending(m => m.CreatedAt).ToListAsync();
    }
}

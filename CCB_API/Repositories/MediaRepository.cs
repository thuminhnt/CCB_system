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

    public async Task<(List<MediaFile> Items, int Total)> SearchAdminAsync(
        int page,
        int pageSize,
        string? search,
        string? entityType)
    {
        var query = _dbSet.Include(m => m.Uploader).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(m =>
                EF.Functions.ILike(m.OriginalName, pattern) ||
                EF.Functions.ILike(m.FileType, pattern) ||
                (m.EntityType != null && EF.Functions.ILike(m.EntityType, pattern)) ||
                (m.Uploader != null && EF.Functions.ILike(m.Uploader.FullName, pattern)));
        }

        if (!string.IsNullOrWhiteSpace(entityType))
        {
            if (entityType == "unassigned")
                query = query.Where(m => m.EntityType == null);
            else
                query = query.Where(m => m.EntityType == entityType);
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}

using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class TagRepository : GenericRepository<Tag>, ITagRepository
{
    public TagRepository(AppDbContext context) : base(context) { }

    public async Task<List<Tag>> GetByTypeAsync(string? type)
    {
        var query = _dbSet.AsQueryable();
        if (!string.IsNullOrWhiteSpace(type))
            query = query.Where(t => t.Type == type);
        return await query.OrderBy(t => t.Name).ToListAsync();
    }
}

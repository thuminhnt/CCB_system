using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class CommunityAppealRepository : GenericRepository<CommunityAppeal>, ICommunityAppealRepository
{
    public CommunityAppealRepository(AppDbContext context) : base(context) { }

    public async Task<CommunityAppeal?> GetBySlugAsync(string slug)
    {
        return await _dbSet
            .Include(a => a.Author)
            .FirstOrDefaultAsync(a => a.Slug == slug);
    }

    public async Task<CommunityAppeal?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(a => a.Author)
            .FirstOrDefaultAsync(a => a.Id == id);
    }
}

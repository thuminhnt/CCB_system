using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class CommunityEventRepository : GenericRepository<CommunityEvent>, ICommunityEventRepository
{
    public CommunityEventRepository(AppDbContext context) : base(context) { }

    public async Task<CommunityEvent?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(e => e.Creator)
            .Include(e => e.Region)
            .Include(e => e.EventRegistrations)
            .FirstOrDefaultAsync(e => e.Id == id);
    }
}

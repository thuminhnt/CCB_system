using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class ServiceHistoryRepository : GenericRepository<ServiceHistory>, IServiceHistoryRepository
{
    public ServiceHistoryRepository(AppDbContext context) : base(context) { }

    public async Task<List<ServiceHistory>> GetByVeteranIdAsync(Guid veteranId)
    {
        return await _dbSet
            .Include(sh => sh.Unit)
            .Include(sh => sh.Region)
            .Include(sh => sh.Period)
            .Where(sh => sh.VeteranId == veteranId)
            .OrderBy(sh => sh.StartYear)
            .ToListAsync();
    }
}

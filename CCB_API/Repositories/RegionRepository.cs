using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class RegionRepository : GenericRepository<Region>, IRegionRepository
{
    public RegionRepository(AppDbContext context) : base(context) { }

    public async Task<List<Region>> GetWithChildrenAsync()
    {
        return await _dbSet.Include(r => r.Children).OrderBy(r => r.Name).ToListAsync();
    }
}

using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class MilitaryUnitRepository : GenericRepository<MilitaryUnit>, IMilitaryUnitRepository
{
    public MilitaryUnitRepository(AppDbContext context) : base(context) { }

    public async Task<List<MilitaryUnit>> GetWithChildrenAsync()
    {
        return await _dbSet.Include(u => u.Children).OrderBy(u => u.Name).ToListAsync();
    }
}

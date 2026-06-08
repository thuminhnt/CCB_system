using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class VeteranConnectionRepository : GenericRepository<VeteranConnection>, IVeteranConnectionRepository
{
    public VeteranConnectionRepository(AppDbContext context) : base(context) { }

    public async Task<bool> ConnectionExistsAsync(Guid veteranId1, Guid veteranId2)
    {
        return await _dbSet.AnyAsync(vc =>
            (vc.VeteranId1 == veteranId1 && vc.VeteranId2 == veteranId2) ||
            (vc.VeteranId1 == veteranId2 && vc.VeteranId2 == veteranId1));
    }

    public async Task<List<VeteranConnection>> GetAsync(Guid? veteranId, string? status)
    {
        var query = _dbSet
            .Include(vc => vc.Veteran1!)
                .ThenInclude(v => v.User)
            .Include(vc => vc.Veteran2!)
                .ThenInclude(v => v.User)
            .AsQueryable();

        if (veteranId.HasValue)
            query = query.Where(vc => vc.VeteranId1 == veteranId || vc.VeteranId2 == veteranId);

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(vc => vc.Status == status);

        return await query.OrderByDescending(vc => vc.CreatedAt).ToListAsync();
    }
}

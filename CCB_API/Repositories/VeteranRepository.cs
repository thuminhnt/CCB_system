using CCB_API.Data;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Veterans;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class VeteranRepository : GenericRepository<Veteran>, IVeteranRepository
{
    public VeteranRepository(AppDbContext context) : base(context) { }

    public async Task<PaginatedResponse<Veteran>> SearchAsync(VeteranSearchRequest request)
    {
        var query = _dbSet.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(v => v.FullName.Contains(request.Search) || 
                                     (v.Hometown != null && v.Hometown.Contains(request.Search)));

        if (!string.IsNullOrWhiteSpace(request.Status))
            query = query.Where(v => v.Status == request.Status);

        if (request.UnitId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.UnitId == request.UnitId));

        if (request.RegionId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.RegionId == request.RegionId));

        if (request.PeriodId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.PeriodId == request.PeriodId));

        query = query.OrderByDescending(v => v.CreatedAt);

        return await PaginationHelper.PaginateAsync(query, request.Page, request.PageSize);
    }

    public async Task<List<Veteran>> GetSuggestionsAsync(Guid veteranId)
    {
        // 1. Get all service_history of veteranId
        var myHistories = await _context.ServiceHistories
            .Where(sh => sh.VeteranId == veteranId)
            .ToListAsync();

        if (!myHistories.Any()) return [];

        var myUnitIds = myHistories.Where(h => h.UnitId.HasValue).Select(h => h.UnitId!.Value).ToHashSet();
        var myRegionIds = myHistories.Where(h => h.RegionId.HasValue).Select(h => h.RegionId!.Value).ToHashSet();
        var myPeriodIds = myHistories.Where(h => h.PeriodId.HasValue).Select(h => h.PeriodId!.Value).ToHashSet();

        // 2. Get existing connections (any status)
        var connectedIds = await _context.VeteranConnections
            .Where(vc => vc.VeteranId1 == veteranId || vc.VeteranId2 == veteranId)
            .Select(vc => vc.VeteranId1 == veteranId ? vc.VeteranId2 : vc.VeteranId1)
            .ToListAsync();

        var excludeIds = new HashSet<Guid>(connectedIds) { veteranId };

        // 3. Find other veterans with matching criteria
        var candidates = await _context.ServiceHistories
            .Where(sh => !excludeIds.Contains(sh.VeteranId))
            .Where(sh => (sh.UnitId.HasValue && myUnitIds.Contains(sh.UnitId.Value)) ||
                         (sh.RegionId.HasValue && myRegionIds.Contains(sh.RegionId.Value)) ||
                         (sh.PeriodId.HasValue && myPeriodIds.Contains(sh.PeriodId.Value)))
            .GroupBy(sh => sh.VeteranId)
            .Select(g => new { VeteranId = g.Key, MatchCount = g.Count() })
            .OrderByDescending(x => x.MatchCount)
            .Take(10)
            .ToListAsync();

        var candidateIds = candidates.Select(c => c.VeteranId).ToList();
        var veterans = await _dbSet.Where(v => candidateIds.Contains(v.Id)).ToListAsync();

        // 4. Sort by match count
        return veterans.OrderByDescending(v => candidates.First(c => c.VeteranId == v.Id).MatchCount).ToList();
    }

    public async Task<List<Veteran>> GetForMapAsync()
    {
        return await _dbSet
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Region)
            .Where(v => v.ServiceHistories.Any(sh => sh.Region != null && sh.Region.Coordinates != null))
            .ToListAsync();
    }

    public async Task<Veteran?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Unit)
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Region)
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Period)
            .FirstOrDefaultAsync(v => v.Id == id);
    }
}

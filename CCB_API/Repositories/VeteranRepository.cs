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
        var query = _dbSet
            .Include(v => v.User)
            .AsQueryable();

        if (SearchQueryHelper.HasTerm(request.Search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(request.Search!));
            query = query.Where(v =>
                EF.Functions.ILike(v.FullName, pattern) ||
                (v.Hometown != null && EF.Functions.ILike(v.Hometown, pattern)) ||
                (v.User != null && v.User.Email != null && EF.Functions.ILike(v.User.Email, pattern)));
        }

        if (!string.IsNullOrWhiteSpace(request.Status))
            query = query.Where(v => v.Status == request.Status);

        if (request.UnitId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.UnitId == request.UnitId));

        if (request.RegionId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.RegionId == request.RegionId));

        if (request.HometownRegionId.HasValue)
        {
            query = query.Where(v =>
                v.UserId != null &&
                v.User!.UserRoles.Any(ur => ur.Role.Name == "veteran"));

            var hometownRegionId = request.HometownRegionId.Value;
            var provinces = await _context.Regions
                .AsNoTracking()
                .Where(r => r.Type == "province")
                .ToListAsync();
            var provinceByName = provinces
                .GroupBy(p => RegionNameNormalizer.Normalize(p.Name))
                .ToDictionary(g => g.Key, g => g.First().Id);

            var hometownCandidates = await query
                .Where(v => v.Hometown != null && v.Hometown != "")
                .Select(v => new { v.Id, v.Hometown })
                .ToListAsync();

            var matchingIds = new List<Guid>();
            foreach (var candidate in hometownCandidates)
            {
                if (RegionNameNormalizer.TryResolveProvinceId(candidate.Hometown!, provinceByName, out var rid)
                    && rid == hometownRegionId)
                    matchingIds.Add(candidate.Id);
            }

            query = matchingIds.Count == 0
                ? query.Where(_ => false)
                : query.Where(v => matchingIds.Contains(v.Id));
        }

        if (request.PeriodId.HasValue)
            query = query.Where(v => v.ServiceHistories.Any(sh => sh.PeriodId == request.PeriodId));

        if (request.SameAsVeteranId.HasValue)
        {
            var referenceId = request.SameAsVeteranId.Value;
            query = query.Where(v => v.Id != referenceId);

            if (request.SameUnit)
            {
                var unitIds = await _context.ServiceHistories
                    .Where(sh => sh.VeteranId == referenceId && sh.UnitId.HasValue)
                    .Select(sh => sh.UnitId!.Value)
                    .Distinct()
                    .ToListAsync();
                query = unitIds.Count == 0
                    ? query.Where(_ => false)
                    : query.Where(v => v.ServiceHistories.Any(sh =>
                        sh.UnitId.HasValue && unitIds.Contains(sh.UnitId.Value)));
            }

            if (request.SameRegion)
            {
                var regionIds = await _context.ServiceHistories
                    .Where(sh => sh.VeteranId == referenceId && sh.RegionId.HasValue)
                    .Select(sh => sh.RegionId!.Value)
                    .Distinct()
                    .ToListAsync();
                query = regionIds.Count == 0
                    ? query.Where(_ => false)
                    : query.Where(v => v.ServiceHistories.Any(sh =>
                        sh.RegionId.HasValue && regionIds.Contains(sh.RegionId.Value)));
            }

            if (request.SamePeriod)
            {
                var periodIds = await _context.ServiceHistories
                    .Where(sh => sh.VeteranId == referenceId && sh.PeriodId.HasValue)
                    .Select(sh => sh.PeriodId!.Value)
                    .Distinct()
                    .ToListAsync();
                query = periodIds.Count == 0
                    ? query.Where(_ => false)
                    : query.Where(v => v.ServiceHistories.Any(sh =>
                        sh.PeriodId.HasValue && periodIds.Contains(sh.PeriodId.Value)));
            }
        }

        query = query.OrderByDescending(v => v.CreatedAt);

        var total = await query.CountAsync();

        if (request.IncludeServiceSummary)
        {
            query = query
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Unit)
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Region)
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Period);
        }

        var veterans = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PaginatedResponse<Veteran>
        {
            Data = veterans,
            Total = total,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }

    private static Veteran BuildTransientProfile(User user) => new()
    {
        Id = Guid.Empty,
        UserId = user.Id,
        FullName = user.FullName,
        Status = "active",
        CreatedAt = user.CreatedAt
    };

    private Veteran EnsureVeteranProfile(User user)
    {
        if (user.Veteran != null)
        {
            if (user.Veteran.FullName != user.FullName)
                user.Veteran.FullName = user.FullName;
            return user.Veteran;
        }

        var veteran = new Veteran
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            FullName = user.FullName,
            Status = "active",
            CreatedAt = DateTime.UtcNow
        };
        _dbSet.Add(veteran);
        user.Veteran = veteran;
        return veteran;
    }

    public async Task<int> BackfillMissingProfilesAsync()
    {
        var missingUsers = await _context.Users
            .Where(u => u.UserRoles.Any(ur => ur.Role.Name == "veteran") && u.Veteran == null)
            .ToListAsync();

        foreach (var user in missingUsers)
            EnsureVeteranProfile(user);

        if (missingUsers.Count > 0)
            await _context.SaveChangesAsync();

        return missingUsers.Count;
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
        var veterans = await _dbSet
            .Include(v => v.User)
            .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Unit)
            .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Region)
            .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Period)
            .Where(v => candidateIds.Contains(v.Id))
            .ToListAsync();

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
            .Include(v => v.User)
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Unit)
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Region)
            .Include(v => v.ServiceHistories)
                .ThenInclude(sh => sh.Period)
            .FirstOrDefaultAsync(v => v.Id == id);
    }

    public async Task<Veteran?> GetByUserIdAsync(Guid userId)
    {
        var user = await _context.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Veteran)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || !user.UserRoles.Any(ur => ur.Role.Name == "veteran"))
            return null;

        var veteran = EnsureVeteranProfile(user);
        await _context.SaveChangesAsync();
        veteran.User = user;
        return veteran;
    }
}

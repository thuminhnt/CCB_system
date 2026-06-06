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
        var userQuery = _context.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Veteran)
            .Where(u => u.UserRoles.Any(ur => ur.Role.Name == "veteran"));

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            userQuery = userQuery.Where(u =>
                u.FullName.Contains(request.Search) ||
                u.Email.Contains(request.Search) ||
                (u.Veteran != null && u.Veteran.Hometown != null && u.Veteran.Hometown.Contains(request.Search)));
        }

        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            userQuery = userQuery.Where(u =>
                u.Veteran != null
                    ? u.Veteran.Status == request.Status
                    : request.Status == "active");
        }

        if (request.UnitId.HasValue)
            userQuery = userQuery.Where(u => u.Veteran != null &&
                u.Veteran.ServiceHistories.Any(sh => sh.UnitId == request.UnitId));

        if (request.RegionId.HasValue)
            userQuery = userQuery.Where(u => u.Veteran != null &&
                u.Veteran.ServiceHistories.Any(sh => sh.RegionId == request.RegionId));

        if (request.PeriodId.HasValue)
            userQuery = userQuery.Where(u => u.Veteran != null &&
                u.Veteran.ServiceHistories.Any(sh => sh.PeriodId == request.PeriodId));

        userQuery = userQuery.OrderByDescending(u => u.CreatedAt);

        var total = await userQuery.CountAsync();
        var users = await userQuery
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        // Pure read: do NOT create/persist profiles here. Veteran profiles are
        // provisioned on role assignment (UserService) and backfilled at startup.
        var veterans = new List<Veteran>();
        foreach (var user in users)
        {
            var veteran = user.Veteran ?? BuildTransientProfile(user);
            veteran.User = user;
            veterans.Add(veteran);
        }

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

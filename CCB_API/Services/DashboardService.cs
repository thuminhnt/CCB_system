using CCB_API.DTOs.Common;
using CCB_API.DTOs.Dashboard;
using CCB_API.Helpers;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class DashboardService : IDashboardService
{
    private readonly Data.AppDbContext _context;

    public DashboardService(Data.AppDbContext context)
    {
        _context = context;
    }

    public async Task<ApiResponse<Dt1DashboardDto>> GetDt1StatsAsync()
    {
        var dto = new Dt1DashboardDto
        {
            TotalVeterans = await _context.Veterans.CountAsync(),
            ActiveVeterans = await _context.Veterans.CountAsync(v => v.Status == "active"),
            DeceasedVeterans = await _context.Veterans.CountAsync(v => v.Status == "deceased"),
            TotalConnections = await _context.VeteranConnections.CountAsync(),
            PendingConnections = await _context.VeteranConnections.CountAsync(vc => vc.Status == "pending"),
            TotalEvents = await _context.CommunityEvents.CountAsync(),
            UpcomingEvents = await _context.CommunityEvents.CountAsync(e => e.Status == "upcoming"),
            TotalRegistrations = await _context.EventRegistrations.CountAsync(),
            TotalMilitaryUnits = await _context.MilitaryUnits.CountAsync(),
            TotalRegions = await _context.Regions.CountAsync()
        };

        return ApiResponse<Dt1DashboardDto>.Ok(dto);
    }

    public async Task<ApiResponse<Dt2DashboardDto>> GetDt2StatsAsync()
    {
        var dto = new Dt2DashboardDto
        {
            TotalHistoricalEvents = await _context.HistoricalEvents.CountAsync(),
            PublishedHistoricalEvents = await _context.HistoricalEvents.CountAsync(he => he.Status == "published"),
            DraftHistoricalEvents = await _context.HistoricalEvents.CountAsync(he => he.Status == "draft"),
            TotalArticles = await _context.Articles.CountAsync(),
            PublishedArticles = await _context.Articles.CountAsync(a => a.Status == "published"),
            DraftArticles = await _context.Articles.CountAsync(a => a.Status == "draft"),
            TotalTags = await _context.Tags.CountAsync(),
            TotalMediaFiles = await _context.MediaFiles.CountAsync(),
            TotalHistoricalFigures = await _context.HistoricalFigures.CountAsync(),
            TotalViewsHistoricalEvents = await _context.HistoricalEvents.SumAsync(he => (long)he.ViewCount),
            TotalViewsArticles = await _context.Articles.SumAsync(a => (long)a.ViewCount)
        };

        return ApiResponse<Dt2DashboardDto>.Ok(dto);
    }

    public async Task<ApiResponse<ProvinceDistributionDto>> GetProvinceDistributionAsync(string metric)
    {
        var normalizedMetric = metric?.Trim().ToLowerInvariant() ?? "hometown";
        if (normalizedMetric is not ("hometown" or "unit" or "events"))
        {
            normalizedMetric = "hometown";
        }

        var provinces = await _context.Regions
            .Where(r => r.Type == "province")
            .OrderBy(r => r.Name)
            .ToListAsync();

        Dictionary<Guid, int> counts;

        if (normalizedMetric == "events")
        {
            counts = await _context.CommunityEvents
                .Where(e => e.DeletedAt == null && e.RegionId != null)
                .GroupBy(e => e.RegionId!.Value)
                .Select(g => new { RegionId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RegionId, x => x.Count);
        }
        else if (normalizedMetric == "unit")
        {
            counts = await _context.ServiceHistories
                .AsNoTracking()
                .Where(sh => sh.UnitId != null
                    && sh.Unit!.RegionId != null
                    && sh.Veteran.UserId != null
                    && sh.Veteran.User!.UserRoles.Any(ur => ur.Role.Name == "veteran"))
                .GroupBy(sh => sh.Unit!.RegionId!.Value)
                .Select(g => new
                {
                    RegionId = g.Key,
                    Count = g.Select(sh => sh.Veteran.UserId!.Value).Distinct().Count()
                })
                .ToDictionaryAsync(x => x.RegionId, x => x.Count);
        }
        else
        {
            var provinceByName = provinces
                .GroupBy(p => RegionNameNormalizer.Normalize(p.Name))
                .ToDictionary(g => g.Key, g => g.First().Id);

            var veterans = await _context.Veterans
                .AsNoTracking()
                .Where(v => v.DeletedAt == null
                    && v.Hometown != null
                    && v.Hometown != ""
                    && v.UserId != null
                    && v.User!.UserRoles.Any(ur => ur.Role.Name == "veteran"))
                .Select(v => new { v.UserId, v.Hometown })
                .ToListAsync();

            var hometownCounts = new Dictionary<Guid, HashSet<Guid>>();
            foreach (var veteran in veterans)
            {
                if (!RegionNameNormalizer.TryResolveProvinceId(veteran.Hometown!, provinceByName, out var regionId))
                    continue;

                if (!hometownCounts.TryGetValue(regionId, out var usersInProvince))
                {
                    usersInProvince = new HashSet<Guid>();
                    hometownCounts[regionId] = usersInProvince;
                }

                usersInProvince.Add(veteran.UserId!.Value);
            }

            counts = hometownCounts.ToDictionary(x => x.Key, x => x.Value.Count);
        }

        var dto = new ProvinceDistributionDto
        {
            Metric = normalizedMetric,
            Items = provinces.Select(p => new ProvinceDistributionItemDto
            {
                RegionId = p.Id,
                RegionName = p.Name,
                Coordinates = p.Coordinates,
                Count = counts.GetValueOrDefault(p.Id, 0)
            }).ToList()
        };

        return ApiResponse<ProvinceDistributionDto>.Ok(dto);
    }

    public async Task<ApiResponse<List<ActivityTimelineItemDto>>> GetActivityTimelineAsync(int limit)
    {
        var take = Math.Clamp(limit, 1, 100);

        var items = await _context.EventRegistrations
            .AsNoTracking()
            .Include(er => er.Veteran)
            .Include(er => er.Event)
            .Where(er => er.Veteran.DeletedAt == null && er.Event.DeletedAt == null)
            .OrderByDescending(er => er.RegisteredAt)
            .Take(take)
            .Select(er => new ActivityTimelineItemDto
            {
                Id = er.Id,
                VeteranId = er.VeteranId,
                VeteranName = er.Veteran.FullName,
                EventId = er.EventId,
                EventTitle = er.Event.Title,
                EventLocation = er.Event.Location,
                Status = er.Status,
                RegisteredAt = er.RegisteredAt,
                EventDate = er.Event.EventDate
            })
            .ToListAsync();

        return ApiResponse<List<ActivityTimelineItemDto>>.Ok(items);
    }
}

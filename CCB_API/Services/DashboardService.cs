using System.Globalization;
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
                .Where(sh => sh.RegionId != null
                    && sh.Veteran.DeletedAt == null
                    && sh.Veteran.UserId != null
                    && sh.Veteran.User!.UserRoles.Any(ur => ur.Role.Name == "veteran"))
                .GroupBy(sh => sh.RegionId!.Value)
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
            .Include(er => er.User)
            .Include(er => er.Event)
            .Where(er => er.Event.DeletedAt == null && (er.Veteran == null || er.Veteran.DeletedAt == null))
            .OrderByDescending(er => er.RegisteredAt)
            .Take(take)
            .Select(er => new ActivityTimelineItemDto
            {
                Id = er.Id,
                VeteranId = er.VeteranId,
                VeteranName = er.Veteran != null ? er.Veteran.FullName : er.User.FullName,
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

    public async Task<ApiResponse<ProvinceDetailDto>> GetProvinceDetailAsync(ProvinceDetailRequest request)
    {
        var metric = request.Metric?.Trim().ToLowerInvariant() ?? "hometown";
        if (metric is not ("hometown" or "unit" or "events"))
            metric = "hometown";

        var region = await _context.Regions
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == request.RegionId && r.Type == "province");

        if (region == null)
            return ApiResponse<ProvinceDetailDto>.Fail(ApiErrors.NotFound("region"));

        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 100);

        var dto = new ProvinceDetailDto
        {
            Metric = metric,
            RegionId = region.Id,
            RegionName = region.Name,
            Page = page,
            PageSize = pageSize
        };

        if (metric == "events")
        {
            var query = _context.CommunityEvents
                .AsNoTracking()
                .Include(e => e.Region)
                .Where(e => e.DeletedAt == null && e.RegionId == request.RegionId);

            if (!string.IsNullOrWhiteSpace(request.Status))
                query = query.Where(e => e.Status == request.Status);

            if (TryParseEventFilterDate(request.EventDate, out var filterDate))
            {
                // Match calendar day in Vietnam (UTC+7), consistent with UI date display.
                const int vietnamOffsetHours = 7;
                var startUtc = new DateTime(filterDate.Year, filterDate.Month, filterDate.Day, 0, 0, 0, DateTimeKind.Utc)
                    .AddHours(-vietnamOffsetHours);
                var endUtc = startUtc.AddDays(1).AddTicks(-1);
                query = query.Where(e => e.EventDate >= startUtc && e.EventDate <= endUtc);
            }

            query = query.OrderByDescending(e => e.EventDate);

            dto.Total = await query.CountAsync();
            var events = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(e => new ProvinceDetailEventDto
                {
                    Id = e.Id,
                    Title = e.Title,
                    Status = e.Status,
                    EventDate = e.EventDate,
                    Location = e.Location,
                    RegionName = e.Region != null ? e.Region.Name : null,
                    EventType = e.EventType,
                    CurrentParticipants = e.EventRegistrations.Count
                })
                .ToListAsync();

            dto.Events = events;
            return ApiResponse<ProvinceDetailDto>.Ok(dto);
        }

        if (metric == "unit")
        {
            dto.AvailableUnits = await _context.ServiceHistories
                .AsNoTracking()
                .Where(sh => sh.RegionId == request.RegionId && sh.UnitId != null && sh.Unit != null)
                .Select(sh => new { sh.UnitId, sh.Unit!.Name })
                .Distinct()
                .OrderBy(x => x.Name)
                .Select(x => new ProvinceDetailUnitOptionDto
                {
                    Id = x.UnitId!.Value,
                    Name = x.Name
                })
                .ToListAsync();

            var veteranQuery = _context.Veterans
                .AsNoTracking()
                .Include(v => v.User)
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Unit)
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Region)
                .Include(v => v.ServiceHistories).ThenInclude(sh => sh.Period)
                .Where(v => v.DeletedAt == null
                    && v.UserId != null
                    && v.User!.UserRoles.Any(ur => ur.Role.Name == "veteran")
                    && v.ServiceHistories.Any(sh => sh.RegionId == request.RegionId));

            if (request.UnitId.HasValue)
            {
                veteranQuery = veteranQuery.Where(v =>
                    v.ServiceHistories.Any(sh =>
                        sh.RegionId == request.RegionId && sh.UnitId == request.UnitId));
            }

            if (SearchQueryHelper.HasTerm(request.Search))
            {
                var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(request.Search!));
                veteranQuery = veteranQuery.Where(v =>
                    EF.Functions.ILike(v.FullName, pattern) ||
                    (v.User != null && v.User.Email != null && EF.Functions.ILike(v.User.Email, pattern)));
            }

            veteranQuery = veteranQuery.OrderBy(v => v.FullName);

            dto.Total = await veteranQuery.CountAsync();
            var veterans = await veteranQuery
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            dto.Veterans = veterans.Select(v => new ProvinceDetailVeteranDto
            {
                Id = v.Id,
                FullName = v.FullName,
                Hometown = v.Hometown,
                Status = v.Status,
                Email = v.User?.Email,
                ServiceRecords = v.ServiceHistories
                    .Where(sh => sh.RegionId == request.RegionId
                        && (!request.UnitId.HasValue || sh.UnitId == request.UnitId))
                    .OrderByDescending(sh => sh.StartYear)
                    .Select(sh => new ProvinceDetailServiceRecordDto
                    {
                        Id = sh.Id,
                        UnitName = sh.Unit?.Name,
                        RegionName = sh.Region?.Name,
                        PeriodName = sh.Period?.Name,
                        StartYear = sh.StartYear,
                        EndYear = sh.EndYear,
                        RoleTitle = sh.RoleTitle
                    })
                    .ToList()
            }).ToList();

            return ApiResponse<ProvinceDetailDto>.Ok(dto);
        }

        // hometown metric
        var provinces = await _context.Regions
            .AsNoTracking()
            .Where(r => r.Type == "province")
            .ToListAsync();

        var provinceByName = provinces
            .GroupBy(p => RegionNameNormalizer.Normalize(p.Name))
            .ToDictionary(g => g.Key, g => g.First().Id);

        var allVeterans = await _context.Veterans
            .AsNoTracking()
            .Include(v => v.User)
            .Where(v => v.DeletedAt == null
                && v.Hometown != null
                && v.Hometown != ""
                && v.UserId != null
                && v.User!.UserRoles.Any(ur => ur.Role.Name == "veteran"))
            .ToListAsync();

        var matched = allVeterans
            .Where(v => RegionNameNormalizer.TryResolveProvinceId(v.Hometown!, provinceByName, out var rid)
                && rid == request.RegionId)
            .ToList();

        if (SearchQueryHelper.HasTerm(request.Search))
        {
            var search = SearchQueryHelper.NormalizeTerm(request.Search!);
            matched = matched
                .Where(v =>
                    SearchQueryHelper.MatchesIgnoreCase(v.FullName, search) ||
                    SearchQueryHelper.MatchesIgnoreCase(v.User?.Email, search) ||
                    SearchQueryHelper.MatchesIgnoreCase(v.Hometown, search))
                .ToList();
        }

        matched = matched.OrderBy(v => v.FullName).ToList();

        dto.Total = matched.Count;
        dto.Veterans = matched
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(v => new ProvinceDetailVeteranDto
            {
                Id = v.Id,
                FullName = v.FullName,
                Hometown = v.Hometown,
                Status = v.Status,
                Email = v.User?.Email
            })
            .ToList();

        return ApiResponse<ProvinceDetailDto>.Ok(dto);
    }

    private static bool TryParseEventFilterDate(string? value, out DateOnly filterDate)
    {
        filterDate = default;
        if (string.IsNullOrWhiteSpace(value)) return false;

        var trimmed = value.Trim();
        if (DateOnly.TryParseExact(trimmed, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out filterDate))
            return true;

        var slashMatch = System.Text.RegularExpressions.Regex.Match(trimmed, @"^(\d{1,2})/(\d{1,2})/(\d{4})$");
        if (!slashMatch.Success) return false;

        var day = int.Parse(slashMatch.Groups[1].Value, CultureInfo.InvariantCulture);
        var month = int.Parse(slashMatch.Groups[2].Value, CultureInfo.InvariantCulture);
        var year = int.Parse(slashMatch.Groups[3].Value, CultureInfo.InvariantCulture);
        if (month is < 1 or > 12 || day is < 1 or > 31) return false;

        try
        {
            filterDate = new DateOnly(year, month, day);
            return true;
        }
        catch (ArgumentOutOfRangeException)
        {
            return false;
        }
    }
}

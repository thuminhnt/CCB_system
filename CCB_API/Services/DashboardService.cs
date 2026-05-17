using CCB_API.DTOs.Common;
using CCB_API.DTOs.Dashboard;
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
}

using CCB_API.DTOs.Common;
using CCB_API.DTOs.Search;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class SearchService : ISearchService
{
    private readonly Data.AppDbContext _context;

    public SearchService(Data.AppDbContext context)
    {
        _context = context;
    }

    public async Task<ApiResponse<GlobalSearchResultDto>> SearchAsync(string? query, int limitPerType)
    {
        var result = new GlobalSearchResultDto();
        if (string.IsNullOrWhiteSpace(query))
            return ApiResponse<GlobalSearchResultDto>.Ok(result);

        var term = query.Trim();
        var limit = limitPerType is < 1 or > 50 ? 10 : limitPerType;

        result.Veterans = await _context.Veterans
            .Where(v => v.Status == "active" &&
                        (v.FullName.Contains(term) || (v.Hometown != null && v.Hometown.Contains(term))))
            .OrderBy(v => v.FullName)
            .Take(limit)
            .Select(v => new SearchItemDto
            {
                Type = "veteran",
                Id = v.Id,
                Title = v.FullName,
                Subtitle = v.Hometown
            })
            .ToListAsync();

        result.CommunityEvents = await _context.CommunityEvents
            .Where(e => e.Title.Contains(term) || (e.Description != null && e.Description.Contains(term)))
            .OrderByDescending(e => e.EventDate)
            .Take(limit)
            .Select(e => new SearchItemDto
            {
                Type = "community_event",
                Id = e.Id,
                Title = e.Title,
                Subtitle = e.Location
            })
            .ToListAsync();

        result.HistoricalEvents = await _context.HistoricalEvents
            .Where(he => he.Status == "published" &&
                         (he.Title.Contains(term) || (he.Overview != null && he.Overview.Contains(term))))
            .OrderBy(he => he.YearStart)
            .Take(limit)
            .Select(he => new SearchItemDto
            {
                Type = "historical_event",
                Id = he.Id,
                Title = he.Title,
                Subtitle = he.Overview,
                Slug = he.Slug
            })
            .ToListAsync();

        result.Articles = await _context.Articles
            .Where(a => a.Status == "published" &&
                        (a.Title.Contains(term) || (a.Content != null && a.Content.Contains(term))))
            .OrderByDescending(a => a.PublishedAt)
            .Take(limit)
            .Select(a => new SearchItemDto
            {
                Type = "article",
                Id = a.Id,
                Title = a.Title,
                Slug = a.Slug
            })
            .ToListAsync();

        return ApiResponse<GlobalSearchResultDto>.Ok(result);
    }
}

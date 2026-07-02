using CCB_API.DTOs.Common;
using CCB_API.DTOs.Search;
using CCB_API.Helpers;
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
        if (!SearchQueryHelper.HasTerm(query))
            return ApiResponse<GlobalSearchResultDto>.Ok(result);

        var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(query!));
        var limit = limitPerType is < 1 or > 50 ? 10 : limitPerType;

        result.Veterans = await _context.Veterans
            .Where(v => v.Status == "active" &&
                        (EF.Functions.ILike(v.FullName, pattern) ||
                         (v.Hometown != null && EF.Functions.ILike(v.Hometown, pattern))))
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
            .Where(e => EF.Functions.ILike(e.Title, pattern) ||
                        (e.Description != null && EF.Functions.ILike(e.Description, pattern)))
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
                         (EF.Functions.ILike(he.Title, pattern) ||
                          (he.Overview != null && EF.Functions.ILike(he.Overview, pattern))))
            .OrderBy(he => he.YearStart)
            .Take(limit)
            .Select(he => new SearchItemDto
            {
                Type = "historical_event",
                Id = he.Id,
                Title = he.Title,
                Subtitle = he.Overview,
                Slug = he.Slug,
                ImageUrl = he.ImageUrl
            })
            .ToListAsync();

        result.Articles = await _context.Articles
            .Where(a => a.Status == "published" &&
                        (EF.Functions.ILike(a.Title, pattern) ||
                         (a.Content != null && EF.Functions.ILike(a.Content, pattern))))
            .OrderByDescending(a => a.PublishedAt)
            .Take(limit)
            .Select(a => new SearchItemDto
            {
                Type = "article",
                Id = a.Id,
                Title = a.Title,
                Slug = a.Slug,
                ImageUrl = a.ImageUrl
            })
            .ToListAsync();

        return ApiResponse<GlobalSearchResultDto>.Ok(result);
    }

    public async Task<ApiResponse<SearchSuggestResultDto>> SuggestAsync(string? query, int limit = 8)
    {
        var search = await SearchAsync(query, 3);
        if (!search.Success || search.Data == null)
            return ApiResponse<SearchSuggestResultDto>.Ok(new SearchSuggestResultDto());

        var merged = search.Data.HistoricalEvents
            .Concat(search.Data.Articles)
            .Concat(search.Data.CommunityEvents)
            .Concat(search.Data.Veterans)
            .Take(limit is < 1 or > 20 ? 8 : limit)
            .ToList();

        return ApiResponse<SearchSuggestResultDto>.Ok(new SearchSuggestResultDto { Items = merged });
    }
}

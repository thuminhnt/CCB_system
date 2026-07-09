using AutoMapper;
using CCB_API.DTOs.Articles;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class ArticleService : IArticleService
{
    private readonly IArticleRepository _repo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public ArticleService(IArticleRepository repo, IMapper mapper, Data.AppDbContext context)
    {
        _repo = repo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<PaginatedResponse<ArticleDto>>> GetAllAsync(int page, int pageSize, string? search, Guid? tagId, Guid? historicalEventId, string? status)
    {
        var query = _context.Articles
            .Include(a => a.Author)
            .Include(a => a.ArticleTags).ThenInclude(at => at.Tag)
            .Include(a => a.HistoricalEvent)
            .Include(a => a.CommunityEvent)
            .AsQueryable();

        if (SearchQueryHelper.HasTerm(search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(search!));
            query = query.Where(a =>
                EF.Functions.ILike(a.Title, pattern) ||
                (a.Content != null && EF.Functions.ILike(a.Content, pattern)));
        }
        if (tagId.HasValue)
            query = query.Where(a => a.ArticleTags.Any(at => at.TagId == tagId));
        if (historicalEventId.HasValue)
            query = query.Where(a => a.HistoricalEventId == historicalEventId);
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(a => a.Status == status);

        query = query.OrderByDescending(a => a.CreatedAt);

        var paginated = await PaginationHelper.PaginateAsync(query, page, pageSize);
        var dto = new PaginatedResponse<ArticleDto>
        {
            Data = _mapper.Map<List<ArticleDto>>(paginated.Data),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<PaginatedResponse<ArticleDto>>.Ok(dto);
    }

    public async Task<ApiResponse<ArticleDto>> GetByIdAsync(Guid id)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<ArticleDto>.Fail(ApiErrors.NotFound("article"));

        return ApiResponse<ArticleDto>.Ok(_mapper.Map<ArticleDto>(entity));
    }

    public async Task<ApiResponse<ArticleDto>> GetBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null) return ApiResponse<ArticleDto>.Fail(ApiErrors.NotFound("article"));

        return ApiResponse<ArticleDto>.Ok(_mapper.Map<ArticleDto>(entity));
    }

    public async Task<ApiResponse<int>> RecordViewBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null) return ApiResponse<int>.Fail(ApiErrors.NotFound("article"));
        if (entity.Status != "published")
            return ApiResponse<int>.Fail(ApiErrors.NotFound("article"));

        entity.ViewCount++;
        await _repo.UpdateAsync(entity);

        return ApiResponse<int>.Ok(entity.ViewCount);
    }

    public async Task<ApiResponse<ArticleDto>> CreateAsync(CreateArticleRequest request, Guid authorId)
    {
        var entity = _mapper.Map<Article>(request);
        entity.Id = Guid.NewGuid();
        entity.AuthorId = authorId;
        entity.Slug = await GenerateUniqueArticleSlugAsync(request.Title);
        entity.Status = "draft";
        entity.Excerpt = string.IsNullOrWhiteSpace(request.Excerpt) ? null : request.Excerpt.Trim();
        entity.IsFeatured = request.IsFeatured ?? false;
        entity.FeaturedOrder = request.FeaturedOrder ?? 0;
        entity.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(entity);

        if (request.TagIds?.Any() == true)
        {
            foreach (var tagId in request.TagIds)
                _context.ArticleTags.Add(new ArticleTag { ArticleId = entity.Id, TagId = tagId });
            await _context.SaveChangesAsync();
        }

        var created = await _repo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<ArticleDto>.Ok(_mapper.Map<ArticleDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<ArticleDto>> UpdateAsync(Guid id, UpdateArticleRequest request)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<ArticleDto>.Fail(ApiErrors.NotFound("article"));

        if (request.Title != null)
        {
            entity.Title = request.Title;
            entity.Slug = await GenerateUniqueArticleSlugAsync(request.Title, id);
        }
        if (request.Content != null) entity.Content = request.Content;
        if (request.Excerpt != null) entity.Excerpt = string.IsNullOrWhiteSpace(request.Excerpt) ? null : request.Excerpt.Trim();
        if (request.IsFeatured.HasValue) entity.IsFeatured = request.IsFeatured.Value;
        if (request.FeaturedOrder.HasValue) entity.FeaturedOrder = request.FeaturedOrder.Value;
        if (request.ImageUrl != null) entity.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        if (request.HistoricalEventId.HasValue) entity.HistoricalEventId = request.HistoricalEventId;
        if (request.CommunityEventId.HasValue) entity.CommunityEventId = request.CommunityEventId;
        if (request.Status != null) entity.Status = request.Status;

        if (request.TagIds != null)
        {
            _context.ArticleTags.RemoveRange(entity.ArticleTags);
            foreach (var tagId in request.TagIds)
                _context.ArticleTags.Add(new ArticleTag { ArticleId = id, TagId = tagId });
        }

        await _context.SaveChangesAsync();
        var updated = await _repo.GetWithDetailsAsync(id);
        return ApiResponse<ArticleDto>.Ok(_mapper.Map<ArticleDto>(updated!), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("article"));
        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<bool>> PublishAsync(Guid id, DateTime? publishAt = null)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("article"));

        var at = publishAt ?? DateTime.UtcNow;
        if (at > DateTime.UtcNow)
        {
            entity.Status = "scheduled";
            entity.PublishedAt = at;
        }
        else
        {
            entity.Status = "published";
            entity.PublishedAt = at;
        }

        await _repo.UpdateAsync(entity);
        return ApiResponse<bool>.Ok(true, ApiMessages.Published());
    }

    public async Task ProcessScheduledPublishAsync()
    {
        var now = DateTime.UtcNow;
        var due = await _context.Articles
            .Where(a => a.Status == "scheduled" && a.PublishedAt != null && a.PublishedAt <= now)
            .ToListAsync();

        if (due.Count == 0) return;

        foreach (var article in due)
            article.Status = "published";

        await _context.SaveChangesAsync();
    }

    public async Task<ApiResponse<List<ArticleDto>>> GetRelatedAsync(Guid id)
    {
        var related = await _repo.GetRelatedAsync(id);
        return ApiResponse<List<ArticleDto>>.Ok(_mapper.Map<List<ArticleDto>>(related));
    }

    public async Task<ApiResponse<ArticlePortalResponse>> GetPortalAsync(
        int page,
        int pageSize,
        int? year = null,
        int? month = null)
    {
        var published = _context.Articles
            .Include(a => a.Author)
            .Include(a => a.ArticleTags).ThenInclude(at => at.Tag)
            .Include(a => a.HistoricalEvent)
            .Include(a => a.CommunityEvent)
            .Where(a => a.Status == "published");

        if (year is > 0 && month is >= 1 and <= 12)
        {
            var start = new DateTime(year.Value, month.Value, 1, 0, 0, 0, DateTimeKind.Utc);
            var end = start.AddMonths(1);
            published = published.Where(a =>
                (a.PublishedAt ?? a.CreatedAt) >= start && (a.PublishedAt ?? a.CreatedAt) < end);
        }
        else if (year is > 0)
        {
            var start = new DateTime(year.Value, 1, 1, 0, 0, 0, DateTimeKind.Utc);
            var end = start.AddYears(1);
            published = published.Where(a =>
                (a.PublishedAt ?? a.CreatedAt) >= start && (a.PublishedAt ?? a.CreatedAt) < end);
        }

        var featuredEntity = await published
            .Where(a => a.IsFeatured)
            .OrderBy(a => a.FeaturedOrder)
            .ThenByDescending(a => a.PublishedAt ?? a.CreatedAt)
            .FirstOrDefaultAsync();

        featuredEntity ??= await published
            .OrderByDescending(a => a.ViewCount)
            .ThenByDescending(a => a.PublishedAt ?? a.CreatedAt)
            .FirstOrDefaultAsync();

        var listQuery = published.AsQueryable();
        if (featuredEntity != null)
            listQuery = listQuery.Where(a => a.Id != featuredEntity.Id);

        listQuery = listQuery
            .OrderByDescending(a => a.ViewCount)
            .ThenByDescending(a => a.PublishedAt ?? a.CreatedAt);

        var paginated = await PaginationHelper.PaginateAsync(listQuery, page, pageSize);
        var response = new ArticlePortalResponse
        {
            Featured = featuredEntity == null ? null : _mapper.Map<ArticleDto>(featuredEntity),
            Items = _mapper.Map<List<ArticleDto>>(paginated.Data),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<ArticlePortalResponse>.Ok(response);
    }

    private Task<string> GenerateUniqueArticleSlugAsync(string title, Guid? excludeId = null)
    {
        return SlugHelper.GenerateUniqueSlugAsync(
            title,
            slug => _context.Articles
                .IgnoreQueryFilters()
                .AnyAsync(a => a.Slug == slug && (excludeId == null || a.Id != excludeId)));
    }
}

using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class HistoricalEventService : IHistoricalEventService
{
    private readonly IHistoricalEventRepository _repo;
    private readonly IHistoricalFigureRepository _figureRepo;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public HistoricalEventService(IHistoricalEventRepository repo, IHistoricalFigureRepository figureRepo, IMapper mapper, Data.AppDbContext context)
    {
        _repo = repo;
        _figureRepo = figureRepo;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<PaginatedResponse<HistoricalEventDto>>> GetAllAsync(int page, int pageSize, string? search, Guid? periodId, Guid? regionId, string? status)
    {
        var query = _context.HistoricalEvents
            .Include(he => he.Period)
            .Include(he => he.Region)
            .Include(he => he.HistoricalEventTags).ThenInclude(t => t.Tag)
            .AsQueryable();

        if (SearchQueryHelper.HasTerm(search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(search!));
            query = query.Where(he =>
                EF.Functions.ILike(he.Title, pattern) ||
                (he.Overview != null && EF.Functions.ILike(he.Overview, pattern)));
        }
        if (periodId.HasValue)
            query = query.Where(he => he.PeriodId == periodId);
        if (regionId.HasValue)
            query = query.Where(he => he.RegionId == regionId);
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(he => he.Status == status);

        query = query.OrderByDescending(he => he.CreatedAt);

        var paginated = await PaginationHelper.PaginateAsync(query, page, pageSize);
        var dto = new PaginatedResponse<HistoricalEventDto>
        {
            Data = _mapper.Map<List<HistoricalEventDto>>(paginated.Data),
            Total = paginated.Total,
            Page = paginated.Page,
            PageSize = paginated.PageSize
        };

        return ApiResponse<PaginatedResponse<HistoricalEventDto>>.Ok(dto);
    }

    public async Task<ApiResponse<HistoricalEventDto>> GetByIdAsync(Guid id)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<HistoricalEventDto>.Fail(ApiErrors.NotFound("historical_event"));

        return ApiResponse<HistoricalEventDto>.Ok(_mapper.Map<HistoricalEventDto>(entity));
    }

    public async Task<ApiResponse<HistoricalEventDto>> GetBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null) return ApiResponse<HistoricalEventDto>.Fail(ApiErrors.NotFound("historical_event"));

        return ApiResponse<HistoricalEventDto>.Ok(_mapper.Map<HistoricalEventDto>(entity));
    }

    public async Task<ApiResponse<int>> RecordViewBySlugAsync(string slug)
    {
        var entity = await _repo.GetBySlugAsync(slug);
        if (entity == null) return ApiResponse<int>.Fail(ApiErrors.NotFound("historical_event"));
        if (entity.Status != "published")
            return ApiResponse<int>.Fail(ApiErrors.NotFound("historical_event"));

        entity.ViewCount++;
        await _repo.UpdateAsync(entity);

        return ApiResponse<int>.Ok(entity.ViewCount);
    }

    public async Task<ApiResponse<HistoricalEventDto>> CreateAsync(CreateHistoricalEventRequest request)
    {
        var entity = _mapper.Map<HistoricalEvent>(request);
        entity.Id = Guid.NewGuid();
        entity.Slug = await GenerateUniqueEventSlugAsync(request.Title);
        entity.Status = "draft";
        entity.CreatedAt = DateTime.UtcNow;

        await _repo.CreateAsync(entity);

        // Assign tags
        if (request.TagIds?.Any() == true)
        {
            foreach (var tagId in request.TagIds)
            {
                _context.HistoricalEventTags.Add(new HistoricalEventTag
                {
                    HistoricalEventId = entity.Id,
                    TagId = tagId
                });
            }
            await _context.SaveChangesAsync();
        }

        var created = await _repo.GetWithDetailsAsync(entity.Id);
        return ApiResponse<HistoricalEventDto>.Ok(_mapper.Map<HistoricalEventDto>(created!), ApiMessages.Created());
    }

    public async Task<ApiResponse<HistoricalEventDto>> UpdateAsync(Guid id, UpdateHistoricalEventRequest request)
    {
        var entity = await _repo.GetWithDetailsAsync(id);
        if (entity == null) return ApiResponse<HistoricalEventDto>.Fail(ApiErrors.NotFound("historical_event"));

        if (request.Title != null)
        {
            entity.Title = request.Title;
            entity.Slug = await GenerateUniqueEventSlugAsync(request.Title, id);
        }
        if (request.PeriodId.HasValue) entity.PeriodId = request.PeriodId;
        if (request.RegionId.HasValue) entity.RegionId = request.RegionId;
        if (request.Overview != null) entity.Overview = request.Overview;
        if (request.HistoricalContext != null) entity.HistoricalContext = request.HistoricalContext;
        if (request.KeyDevelopments != null) entity.KeyDevelopments = request.KeyDevelopments;
        if (request.ImageUrl != null) entity.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        if (request.YearStart.HasValue) entity.YearStart = request.YearStart.Value;
        if (request.YearEnd.HasValue) entity.YearEnd = request.YearEnd;

        // Update tags if provided
        if (request.TagIds != null)
        {
            _context.HistoricalEventTags.RemoveRange(entity.HistoricalEventTags);
            foreach (var tagId in request.TagIds)
            {
                _context.HistoricalEventTags.Add(new HistoricalEventTag
                {
                    HistoricalEventId = id,
                    TagId = tagId
                });
            }
        }

        await _context.SaveChangesAsync();
        var updated = await _repo.GetWithDetailsAsync(id);
        return ApiResponse<HistoricalEventDto>.Ok(_mapper.Map<HistoricalEventDto>(updated!), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        if (!await _repo.ExistsAsync(id))
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_event"));
        await _repo.DeleteAsync(id);
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<bool>> PublishAsync(Guid id)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_event"));

        entity.Status = "published";
        await _repo.UpdateAsync(entity);
        return ApiResponse<bool>.Ok(true, ApiMessages.Published());
    }

    public async Task<ApiResponse<bool>> UnpublishAsync(Guid id)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity == null) return ApiResponse<bool>.Fail(ApiErrors.NotFound("historical_event"));

        entity.Status = "draft";
        await _repo.UpdateAsync(entity);
        return ApiResponse<bool>.Ok(true, ApiMessages.StatusUpdated());
    }

    public async Task<ApiResponse<List<HistoricalFigureDto>>> GetFiguresAsync(Guid eventId)
    {
        var figures = await _figureRepo.GetByEventIdAsync(eventId);
        return ApiResponse<List<HistoricalFigureDto>>.Ok(_mapper.Map<List<HistoricalFigureDto>>(figures));
    }

    public async Task<ApiResponse<List<HistoricalEventDto>>> GetRelatedAsync(Guid id)
    {
        var related = await _repo.GetRelatedAsync(id);
        return ApiResponse<List<HistoricalEventDto>>.Ok(_mapper.Map<List<HistoricalEventDto>>(related));
    }

    public async Task<ApiResponse<List<HistoricalEventDto>>> GetTimelineAsync(Guid? periodId)
    {
        var events = await _repo.GetTimelineAsync(periodId);
        return ApiResponse<List<HistoricalEventDto>>.Ok(_mapper.Map<List<HistoricalEventDto>>(events));
    }

    private Task<string> GenerateUniqueEventSlugAsync(string title, Guid? excludeId = null)
    {
        return SlugHelper.GenerateUniqueSlugAsync(
            title,
            slug => _context.HistoricalEvents
                .IgnoreQueryFilters()
                .AnyAsync(e => e.Slug == slug && (excludeId == null || e.Id != excludeId)));
    }
}

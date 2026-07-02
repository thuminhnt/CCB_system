using AutoMapper;
using CCB_API.Constants;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.DTOs.Veterans;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class VeteranService : IVeteranService
{
    private readonly IVeteranRepository _veteranRepository;
    private readonly IHistoricalFigureRepository _figureRepository;
    private readonly IMapper _mapper;

    public VeteranService(
        IVeteranRepository veteranRepository,
        IHistoricalFigureRepository figureRepository,
        IMapper mapper)
    {
        _veteranRepository = veteranRepository;
        _figureRepository = figureRepository;
        _mapper = mapper;
    }

    public async Task<ApiResponse<PaginatedResponse<VeteranDto>>> SearchAsync(VeteranSearchRequest request, bool includeSensitive)
    {
        var result = await _veteranRepository.SearchAsync(request);
        var data = _mapper.Map<List<VeteranDto>>(result.Data);
        if (request.IncludeServiceSummary)
            ApplyServiceSummaries(data, result.Data);
        if (!includeSensitive)
            data.ForEach(RemoveSensitiveData);

        var dto = new PaginatedResponse<VeteranDto>
        {
            Data = data,
            Total = result.Total,
            Page = result.Page,
            PageSize = result.PageSize
        };
        return ApiResponse<PaginatedResponse<VeteranDto>>.Ok(dto);
    }

    public async Task<ApiResponse<VeteranDto>> GetByIdAsync(Guid id, bool includeSensitive)
    {
        var veteran = await _veteranRepository.GetWithDetailsAsync(id);
        if (veteran == null)
            return ApiResponse<VeteranDto>.Fail(ApiErrors.NotFound("veteran"));

        var dto = _mapper.Map<VeteranDto>(veteran);
        if (!includeSensitive)
            RemoveSensitiveData(dto);

        return ApiResponse<VeteranDto>.Ok(dto);
    }

    private static void RemoveSensitiveData(VeteranDto dto)
    {
        // Personal contact info is only exposed to authenticated users.
        dto.Email = null;
    }

    public async Task<ApiResponse<VeteranDto>> GetByUserIdAsync(Guid userId)
    {
        var veteran = await _veteranRepository.GetByUserIdAsync(userId);
        if (veteran == null)
            return ApiResponse<VeteranDto>.Fail(ApiErrors.NotFound("veteran"));

        return ApiResponse<VeteranDto>.Ok(_mapper.Map<VeteranDto>(veteran));
    }

    public async Task<ApiResponse<VeteranDto>> CreateAsync(CreateVeteranRequest request, Guid createdBy)
    {
        var veteran = _mapper.Map<Veteran>(request);
        veteran.Id = Guid.NewGuid();
        veteran.CreatedAt = DateTime.UtcNow;

        await _veteranRepository.CreateAsync(veteran);
        return ApiResponse<VeteranDto>.Ok(_mapper.Map<VeteranDto>(veteran), ApiMessages.Created());
    }

    public async Task<ApiResponse<VeteranDto>> UpdateAsync(Guid id, UpdateVeteranRequest request, Guid updatedBy, bool isAdmin)
    {
        var veteran = await _veteranRepository.GetByIdAsync(id);
        if (veteran == null)
            return ApiResponse<VeteranDto>.Fail(ApiErrors.NotFound("veteran"));

        if (!isAdmin && veteran.UserId != updatedBy)
            return ApiResponse<VeteranDto>.Fail(
                ApiErrors.BadRequest(ErrorMessageKeys.ErrorsBadRequest, "You can only update your own veteran profile.", ErrorCodes.Forbidden));

        if (!string.IsNullOrWhiteSpace(request.FullName)) veteran.FullName = request.FullName;
        if (request.BirthYear.HasValue) veteran.BirthYear = request.BirthYear;
        if (request.DeathYear.HasValue) veteran.DeathYear = request.DeathYear;
        if (request.Hometown != null) veteran.Hometown = request.Hometown;
        if (request.Achievements != null) veteran.Achievements = request.Achievements;
        if (!string.IsNullOrWhiteSpace(request.Status)) veteran.Status = request.Status;

        await _veteranRepository.UpdateAsync(veteran);
        return ApiResponse<VeteranDto>.Ok(_mapper.Map<VeteranDto>(veteran), ApiMessages.Updated());
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid deletedBy)
    {
        var veteran = await _veteranRepository.GetByIdAsync(id);
        if (veteran == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("veteran"));

        await _veteranRepository.DeleteAsync(id); // soft delete
        return ApiResponse<bool>.Ok(true, ApiMessages.Deleted());
    }

    public async Task<ApiResponse<PaginatedResponse<VeteranSuggestionDto>>> GetSuggestionsAsync(Guid veteranId, int page, int pageSize)
    {
        var result = await _veteranRepository.GetSuggestionsAsync(veteranId, page, pageSize);

        var data = new List<VeteranSuggestionDto>(result.Data.Count);
        foreach (var item in result.Data)
        {
            var dto = _mapper.Map<VeteranSuggestionDto>(item.Veteran);
            dto.MatchScore = item.Score;
            dto.MatchedFields = item.MatchedFields;
            dto.ServiceSummary = BuildServiceSummary(item.Veteran);
            data.Add(dto);
        }

        var dtoResult = new PaginatedResponse<VeteranSuggestionDto>
        {
            Data = data,
            Total = result.Total,
            Page = result.Page,
            PageSize = result.PageSize,
        };
        return ApiResponse<PaginatedResponse<VeteranSuggestionDto>>.Ok(dtoResult);
    }

    private static void ApplyServiceSummaries(List<VeteranDto> dtos, List<Veteran> veterans)
    {
        var byId = veterans.ToDictionary(v => v.Id);
        foreach (var dto in dtos)
        {
            if (byId.TryGetValue(dto.Id, out var veteran))
                dto.ServiceSummary = BuildServiceSummary(veteran);
        }
    }

    private static VeteranServiceSummaryDto BuildServiceSummary(Veteran veteran)
    {
        var histories = veteran.ServiceHistories;
        return new VeteranServiceSummaryDto
        {
            UnitsLabel = JoinDistinctLabels(histories.Select(sh => sh.Unit?.Name)),
            RegionsLabel = JoinDistinctLabels(histories.Select(sh => sh.Region?.Name)),
            PeriodsLabel = JoinDistinctLabels(histories.Select(sh => sh.Period?.Name)),
        };
    }

    private static string? JoinDistinctLabels(IEnumerable<string?> values)
    {
        var labels = values
            .Where(v => !string.IsNullOrWhiteSpace(v))
            .Select(v => v!.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(v => v, StringComparer.OrdinalIgnoreCase)
            .ToList();
        return labels.Count == 0 ? null : string.Join(", ", labels);
    }

    public async Task<ApiResponse<List<VeteranMapDto>>> GetForMapAsync()
    {
        var veterans = await _veteranRepository.GetForMapAsync();
        return ApiResponse<List<VeteranMapDto>>.Ok(_mapper.Map<List<VeteranMapDto>>(veterans));
    }

    public async Task<ApiResponse<List<HistoricalFigureDto>>> GetHistoricalFiguresAsync(Guid veteranId)
    {
        var veteran = await _veteranRepository.GetByIdAsync(veteranId);
        if (veteran == null)
            return ApiResponse<List<HistoricalFigureDto>>.Fail(ApiErrors.NotFound("veteran"));

        var figures = await _figureRepository.GetByVeteranIdAsync(veteranId);
        return ApiResponse<List<HistoricalFigureDto>>.Ok(_mapper.Map<List<HistoricalFigureDto>>(figures));
    }
}

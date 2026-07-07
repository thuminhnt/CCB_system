using CCB_API.DTOs.Common;
using CCB_API.DTOs.HistoricalEvents;

namespace CCB_API.Services.Interfaces;

public interface IHistoricalEventService
{
    Task<ApiResponse<PaginatedResponse<HistoricalEventDto>>> GetAllAsync(int page, int pageSize, string? search, Guid? periodId, Guid? regionId, string? status);
    Task<ApiResponse<HistoricalEventDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<HistoricalEventDto>> GetBySlugAsync(string slug);
    Task<ApiResponse<int>> RecordViewBySlugAsync(string slug);
    Task<ApiResponse<HistoricalEventDto>> CreateAsync(CreateHistoricalEventRequest request);
    Task<ApiResponse<HistoricalEventDto>> UpdateAsync(Guid id, UpdateHistoricalEventRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
    Task<ApiResponse<bool>> PublishAsync(Guid id);
    Task<ApiResponse<bool>> UnpublishAsync(Guid id);
    Task<ApiResponse<List<HistoricalFigureDto>>> GetFiguresAsync(Guid eventId);
    Task<ApiResponse<List<HistoricalEventDto>>> GetRelatedAsync(Guid id);
    Task<ApiResponse<List<HistoricalEventDto>>> GetTimelineAsync(Guid? periodId);
}

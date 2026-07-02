using CCB_API.DTOs.Common;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.DTOs.Veterans;

namespace CCB_API.Services.Interfaces;

public interface IVeteranService
{
    Task<ApiResponse<PaginatedResponse<VeteranDto>>> SearchAsync(VeteranSearchRequest request, bool includeSensitive);
    Task<ApiResponse<VeteranDto>> GetByIdAsync(Guid id, bool includeSensitive);
    Task<ApiResponse<VeteranDto>> GetByUserIdAsync(Guid userId);
    Task<ApiResponse<VeteranDto>> CreateAsync(CreateVeteranRequest request, Guid createdBy);
    Task<ApiResponse<VeteranDto>> UpdateAsync(Guid id, UpdateVeteranRequest request, Guid updatedBy, bool isAdmin);
    Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid deletedBy);
    Task<ApiResponse<PaginatedResponse<VeteranSuggestionDto>>> GetSuggestionsAsync(Guid veteranId, int page, int pageSize);
    Task<ApiResponse<List<VeteranMapDto>>> GetForMapAsync();
    Task<ApiResponse<List<HistoricalFigureDto>>> GetHistoricalFiguresAsync(Guid veteranId);
}

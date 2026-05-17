using CCB_API.DTOs.Common;
using CCB_API.DTOs.Tags;

namespace CCB_API.Services.Interfaces;

public interface ITagService
{
    Task<ApiResponse<List<TagDto>>> GetAllAsync(string? type);
    Task<ApiResponse<TagDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<TagDto>> CreateAsync(CreateTagRequest request);
    Task<ApiResponse<TagDto>> UpdateAsync(Guid id, UpdateTagRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
    Task<ApiResponse<bool>> AssignToArticleAsync(Guid articleId, List<Guid> tagIds);
    Task<ApiResponse<bool>> AssignToHistoricalEventAsync(Guid eventId, List<Guid> tagIds);
}

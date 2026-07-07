using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityAppeals;

namespace CCB_API.Services.Interfaces;

public interface ICommunityAppealService
{
    Task<ApiResponse<PaginatedResponse<CommunityAppealDto>>> GetAllAsync(
        int page,
        int pageSize,
        string? search,
        string? appealType,
        string? status);
    Task<ApiResponse<CommunityAppealDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<CommunityAppealDto>> GetBySlugAsync(string slug);
    Task<ApiResponse<int>> RecordViewBySlugAsync(string slug);
    Task<ApiResponse<CommunityAppealDto>> CreateAsync(CreateCommunityAppealRequest request, Guid authorId);
    Task<ApiResponse<CommunityAppealDto>> UpdateAsync(Guid id, UpdateCommunityAppealRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
    Task<ApiResponse<bool>> PublishAsync(Guid id);
    Task<ApiResponse<List<CommunityAppealCommentDto>>> GetCommentsAsync(Guid appealId);
    Task<ApiResponse<CommunityAppealCommentDto>> CreateCommentAsync(
        Guid appealId,
        CreateCommunityAppealCommentRequest request,
        Guid authorId);
    Task<ApiResponse<bool>> DeleteCommentAsync(Guid commentId, Guid currentUserId, bool isAdmin);
}

using CCB_API.DTOs.Articles;
using CCB_API.DTOs.Common;

namespace CCB_API.Services.Interfaces;

public interface IArticleService
{
    Task<ApiResponse<PaginatedResponse<ArticleDto>>> GetAllAsync(int page, int pageSize, string? search, Guid? tagId, Guid? historicalEventId, string? status);
    Task<ApiResponse<ArticleDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<ArticleDto>> GetBySlugAsync(string slug);
    Task<ApiResponse<int>> RecordViewBySlugAsync(string slug);
    Task<ApiResponse<ArticleDto>> CreateAsync(CreateArticleRequest request, Guid authorId);
    Task<ApiResponse<ArticleDto>> UpdateAsync(Guid id, UpdateArticleRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
    Task<ApiResponse<bool>> PublishAsync(Guid id, DateTime? publishAt = null);
    Task ProcessScheduledPublishAsync();
    Task<ApiResponse<List<ArticleDto>>> GetRelatedAsync(Guid id);
    Task<ApiResponse<ArticlePortalResponse>> GetPortalAsync(int page, int pageSize, int? year = null, int? month = null);
}

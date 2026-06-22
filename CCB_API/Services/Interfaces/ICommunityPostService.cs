using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityPosts;

namespace CCB_API.Services.Interfaces;

public interface ICommunityPostService
{
    Task<ApiResponse<PaginatedResponse<CommunityPostDto>>> GetFeedAsync(int page, int pageSize, Guid? currentUserId);
    Task<ApiResponse<CommunityPostDto>> CreateAsync(CreateCommunityPostRequest request, Guid authorId);
    Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<bool>> ToggleLikeAsync(Guid postId, Guid userId);
    Task<ApiResponse<List<CommunityPostCommentDto>>> GetCommentsAsync(Guid postId);
    Task<ApiResponse<CommunityPostCommentDto>> CreateCommentAsync(Guid postId, CreateCommunityPostCommentRequest request, Guid authorId);
    Task<ApiResponse<bool>> DeleteCommentAsync(Guid commentId, Guid currentUserId, bool isAdmin);
}

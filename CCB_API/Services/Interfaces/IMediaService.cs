using CCB_API.DTOs.Common;
using CCB_API.DTOs.Media;

namespace CCB_API.Services.Interfaces;

public interface IMediaService
{
    Task<ApiResponse<MediaFileDto>> UploadAsync(IFormFile file, string? entityType, Guid? entityId, Guid uploadedBy);
    Task<ApiResponse<MediaFileDto>> LinkExternalAsync(LinkExternalMediaRequest request, Guid uploadedBy);
    Task<ApiResponse<List<MediaFileDto>>> GetByEntityAsync(string? entityType, Guid? entityId);
    Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid userId);
}

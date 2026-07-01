using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranMemories;

namespace CCB_API.Services.Interfaces;

public interface IVeteranMemoryService
{
    Task<ApiResponse<List<VeteranMemoryAlbumDto>>> GetByVeteranIdAsync(Guid veteranId);
    Task<ApiResponse<VeteranMemoryAlbumDto>> CreateAlbumAsync(CreateVeteranMemoryAlbumRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<VeteranMemoryAlbumDto>> UpdateAlbumAsync(Guid id, UpdateVeteranMemoryAlbumRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<bool>> DeleteAlbumAsync(Guid id, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<VeteranMemoryPhotoDto>> CreatePhotoAsync(CreateVeteranMemoryPhotoRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<VeteranMemoryPhotoDto>> UpdatePhotoAsync(Guid id, UpdateVeteranMemoryPhotoRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<bool>> DeletePhotoAsync(Guid id, Guid currentUserId, bool isAdmin);
}

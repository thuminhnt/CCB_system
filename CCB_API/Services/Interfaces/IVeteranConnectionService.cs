using CCB_API.DTOs.Common;
using CCB_API.DTOs.VeteranConnections;

namespace CCB_API.Services.Interfaces;

public interface IVeteranConnectionService
{
    Task<ApiResponse<List<VeteranConnectionDto>>> GetAsync(Guid? veteranId, string? status);
    Task<ApiResponse<VeteranConnectionDto>> CreateAsync(CreateVeteranConnectionRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<VeteranConnectionDto>> UpdateStatusAsync(Guid id, string status, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin);
}

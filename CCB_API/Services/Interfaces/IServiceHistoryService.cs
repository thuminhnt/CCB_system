using CCB_API.DTOs.Common;
using CCB_API.DTOs.ServiceHistory;

namespace CCB_API.Services.Interfaces;

public interface IServiceHistoryService
{
    Task<ApiResponse<List<ServiceHistoryDto>>> GetByVeteranIdAsync(Guid veteranId);
    Task<ApiResponse<ServiceHistoryDto>> CreateAsync(CreateServiceHistoryRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<ServiceHistoryDto>> UpdateAsync(Guid id, UpdateServiceHistoryRequest request, Guid currentUserId, bool isAdmin);
    Task<ApiResponse<bool>> DeleteAsync(Guid id, Guid currentUserId, bool isAdmin);
}

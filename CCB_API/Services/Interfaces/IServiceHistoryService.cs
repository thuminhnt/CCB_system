using CCB_API.DTOs.Common;
using CCB_API.DTOs.ServiceHistory;

namespace CCB_API.Services.Interfaces;

public interface IServiceHistoryService
{
    Task<ApiResponse<List<ServiceHistoryDto>>> GetByVeteranIdAsync(Guid veteranId);
    Task<ApiResponse<ServiceHistoryDto>> CreateAsync(CreateServiceHistoryRequest request);
    Task<ApiResponse<ServiceHistoryDto>> UpdateAsync(Guid id, UpdateServiceHistoryRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
}

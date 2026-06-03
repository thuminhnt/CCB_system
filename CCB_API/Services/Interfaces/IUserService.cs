using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;

namespace CCB_API.Services.Interfaces;

public interface IUserService
{
    Task<ApiResponse<PaginatedResponse<UserDto>>> GetAllAsync(int page, int pageSize, string? search, bool? isActive = null, string? role = null);
    Task<ApiResponse<UserDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<UserDto>> CreateAsync(CreateUserRequest request);
    Task<ApiResponse<UserDto>> UpdateRolesAsync(Guid id, UpdateUserRoleRequest request);
    Task<ApiResponse<UserDto>> UpdateStatusAsync(Guid id, UpdateUserStatusRequest request);
    Task<ApiResponse<UserDto>> UpdateAsync(Guid id, UpdateUserRequest request);
}

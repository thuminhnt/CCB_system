using CCB_API.DTOs.Auth;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;

namespace CCB_API.Services.Interfaces;

public interface IAuthService
{
    Task<ApiResponse<LoginResponse>> RegisterAsync(RegisterRequest request);
    Task<ApiResponse<LoginResponse>> LoginAsync(LoginRequest request);
    Task<ApiResponse<LoginResponse>> RefreshAsync(RefreshTokenRequest request);
    Task<ApiResponse<LoginResponse>> LoginWithGoogleAsync(GoogleLoginRequest request);
    Task<ApiResponse<bool>> ForgotPasswordAsync(ForgotPasswordRequest request);
    Task<ApiResponse<bool>> ResetPasswordAsync(ResetPasswordRequest request);
    Task<ApiResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordRequest request);
    Task<ApiResponse<UserDto>> GetMeAsync(Guid userId);
    Task<ApiResponse<UserDto>> UpdateMeAsync(Guid userId, UpdateUserRequest request);
}

using AutoMapper;
using CCB_API.DTOs.Auth;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _config;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public AuthService(IUserRepository userRepository, IConfiguration config, IMapper mapper, Data.AppDbContext context)
    {
        _userRepository = userRepository;
        _config = config;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<LoginResponse>> RegisterAsync(RegisterRequest request)
    {
        var existingUser = await _userRepository.GetByEmailAsync(request.Email);
        if (existingUser != null)
            return ApiResponse<LoginResponse>.Fail("Email đã được sử dụng.");

        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = PasswordHelper.HashPassword(request.Password),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _userRepository.CreateAsync(user);

        // Assign default role "user"
        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "user");
        if (userRole != null)
        {
            _context.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = userRole.Id });
            await _context.SaveChangesAsync();
        }

        var roles = new List<string> { "user" };
        var token = JwtHelper.GenerateToken(user.Id, user.Email, roles, _config);

        return ApiResponse<LoginResponse>.Ok(new LoginResponse
        {
            AccessToken = token,
            RefreshToken = JwtHelper.GenerateRefreshToken(),
            ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_config["Jwt:AccessTokenExpirationMinutes"] ?? "15")),
            User = new UserInfo
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                AvatarUrl = user.AvatarUrl,
                Roles = roles
            }
        }, "Đăng ký thành công.");
    }

    public async Task<ApiResponse<LoginResponse>> LoginAsync(LoginRequest request)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email);
        if (user == null || !PasswordHelper.VerifyPassword(request.Password, user.PasswordHash))
            return ApiResponse<LoginResponse>.Fail("Email hoặc mật khẩu không đúng.");

        if (!user.IsActive)
            return ApiResponse<LoginResponse>.Fail("Tài khoản đã bị khóa.");

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var token = JwtHelper.GenerateToken(user.Id, user.Email, roles, _config);

        return ApiResponse<LoginResponse>.Ok(new LoginResponse
        {
            AccessToken = token,
            RefreshToken = JwtHelper.GenerateRefreshToken(),
            ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_config["Jwt:AccessTokenExpirationMinutes"] ?? "15")),
            User = new UserInfo
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                AvatarUrl = user.AvatarUrl,
                Roles = roles
            }
        }, "Đăng nhập thành công.");
    }

    public async Task<ApiResponse<bool>> ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email);
        if (user == null)
            return ApiResponse<bool>.Ok(true, "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.");

        // In production, send email with reset token. For now, just return success.
        return ApiResponse<bool>.Ok(true, "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.");
    }

    public async Task<ApiResponse<bool>> ResetPasswordAsync(ResetPasswordRequest request)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email);
        if (user == null)
            return ApiResponse<bool>.Fail("Email không tồn tại.");

        // In production, validate reset token
        user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword);
        await _userRepository.UpdateAsync(user);

        return ApiResponse<bool>.Ok(true, "Đặt lại mật khẩu thành công.");
    }

    public async Task<ApiResponse<UserDto>> GetMeAsync(Guid userId)
    {
        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null)
            return ApiResponse<UserDto>.Fail("Không tìm thấy người dùng.");

        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user));
    }

    public async Task<ApiResponse<UserDto>> UpdateMeAsync(Guid userId, UpdateUserRequest request)
    {
        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null)
            return ApiResponse<UserDto>.Fail("Không tìm thấy người dùng.");

        if (!string.IsNullOrWhiteSpace(request.FullName))
            user.FullName = request.FullName;
        if (request.AvatarUrl != null)
            user.AvatarUrl = request.AvatarUrl;

        await _userRepository.UpdateAsync(user);
        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user), "Cập nhật thành công.");
    }
}

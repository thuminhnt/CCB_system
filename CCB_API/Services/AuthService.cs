using System.Security.Cryptography;
using AutoMapper;
using Google.Apis.Auth;
using CCB_API.Constants;
using CCB_API.DTOs.Auth;
using CCB_API.DTOs.Common;
using CCB_API.DTOs.Users;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace CCB_API.Services;

public class AuthService : IAuthService
{
    private const string PasswordResetCachePrefix = "pwdreset:";
    private const string RefreshTokenCachePrefix = "refresh:";
    private static readonly TimeSpan PasswordResetTokenLifetime = TimeSpan.FromHours(1);

    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _config;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;
    private readonly IMemoryCache _cache;
    private readonly IEmailService _emailService;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        IUserRepository userRepository,
        IConfiguration config,
        IMapper mapper,
        Data.AppDbContext context,
        IMemoryCache cache,
        IEmailService emailService,
        ILogger<AuthService> logger)
    {
        _userRepository = userRepository;
        _config = config;
        _mapper = mapper;
        _context = context;
        _cache = cache;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<ApiResponse<LoginResponse>> RegisterAsync(RegisterRequest request)
    {
        var existingUser = await _userRepository.GetByEmailAsync(request.Email);
        if (existingUser != null)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.EmailAlreadyUsed());

        var normalizedNationalId = NationalIdHelper.Normalize(request.NationalId);
        if (await _userRepository.NationalIdExistsAsync(normalizedNationalId))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.NationalIdAlreadyUsed());

        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim(),
            NationalId = normalizedNationalId,
            PasswordHash = PasswordHelper.HashPassword(request.Password),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _userRepository.CreateAsync(user);

        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "user");
        if (userRole != null)
        {
            _context.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = userRole.Id });
            await _context.SaveChangesAsync();
        }

        var roles = new List<string> { "user" };
        var userWithRoles = await _userRepository.GetWithRolesAsync(user.Id);
        var loginResponse = IssueTokens(userWithRoles ?? user, roles);

        return ApiResponse<LoginResponse>.Ok(loginResponse, ApiMessages.AuthRegister());
    }

    public async Task<ApiResponse<LoginResponse>> LoginAsync(LoginRequest request)
    {
        var account = request.Account.Trim();
        User? user;

        if (NationalIdHelper.LooksLikeEmail(account))
        {
            user = await _userRepository.GetByEmailAsync(account);
        }
        else
        {
            var normalized = NationalIdHelper.Normalize(account);
            if (!NationalIdHelper.IsValidFormat(normalized))
                return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

            user = await _userRepository.GetByNationalIdAsync(normalized);
        }

        if (user == null || !PasswordHelper.VerifyPassword(request.Password, user.PasswordHash))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

        if (!user.IsActive)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.AccountLocked());

        var userWithRoles = await _userRepository.GetWithRolesAsync(user.Id);
        if (userWithRoles == null)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

        var loginResponse = IssueTokens(userWithRoles);
        return ApiResponse<LoginResponse>.Ok(loginResponse, ApiMessages.AuthLogin());
    }

    public async Task<ApiResponse<LoginResponse>> RefreshAsync(RefreshTokenRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidRefreshToken());

        var cacheKey = $"{RefreshTokenCachePrefix}{request.RefreshToken}";
        if (!_cache.TryGetValue(cacheKey, out Guid userId))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidRefreshToken());

        _cache.Remove(cacheKey);

        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null || !user.IsActive)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidRefreshToken());

        var loginResponse = IssueTokens(user);
        return ApiResponse<LoginResponse>.Ok(loginResponse, ApiMessages.AuthLogin());
    }

    public async Task<ApiResponse<LoginResponse>> LoginWithGoogleAsync(GoogleLoginRequest request)
    {
        var clientId = _config["Authentication:Google:ClientId"]?.Trim();
        if (string.IsNullOrEmpty(clientId))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

        GoogleJsonWebSignature.Payload payload;
        try
        {
            var settings = new GoogleJsonWebSignature.ValidationSettings()
            {
                Audience = new[] { clientId }
            };
            payload = await GoogleJsonWebSignature.ValidateAsync(request.TokenId, settings);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Invalid Google token.");
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());
        }

        if (!payload.EmailVerified || string.IsNullOrWhiteSpace(payload.Email))
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

        var user = await _userRepository.GetByEmailAsync(payload.Email);

        if (user == null)
        {
            user = new User
            {
                Id = Guid.NewGuid(),
                FullName = payload.Name,
                Email = payload.Email,
                PasswordHash = PasswordHelper.HashPassword(Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))),
                AvatarUrl = payload.Picture,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _userRepository.CreateAsync(user);

            var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "user");
            if (userRole != null)
            {
                _context.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = userRole.Id });
                await _context.SaveChangesAsync();
            }

            var roles = new List<string> { "user" };
            var userWithRoles = await _userRepository.GetWithRolesAsync(user.Id);
            var loginResponse = IssueTokens(userWithRoles ?? user, roles);

            return ApiResponse<LoginResponse>.Ok(loginResponse, ApiMessages.AuthLogin());
        }

        if (!user.IsActive)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.AccountLocked());

        if (string.IsNullOrWhiteSpace(user.AvatarUrl) && !string.IsNullOrWhiteSpace(payload.Picture))
        {
            user.AvatarUrl = payload.Picture;
            await _userRepository.UpdateAsync(user);
        }

        var withRoles = await _userRepository.GetWithRolesAsync(user.Id);
        if (withRoles == null)
            return ApiResponse<LoginResponse>.Fail(ApiErrors.InvalidCredentials());

        var response = IssueTokens(withRoles);
        return ApiResponse<LoginResponse>.Ok(response, ApiMessages.AuthLogin());
    }

    public async Task<ApiResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordRequest request)
    {
        if (request.NewPassword != request.ConfirmPassword)
            return ApiResponse<bool>.Fail(ApiErrors.PasswordConfirmMismatch());

        if (!PasswordValidationRules.HasMinLength(request.NewPassword) ||
            !PasswordValidationRules.HasUpperAndLowerCase(request.NewPassword))
            return ApiResponse<bool>.Fail(ApiErrors.ValidationFailed());

        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null)
            return ApiResponse<bool>.Fail(ApiErrors.NotFound("user"));

        if (!user.MustChangePassword)
        {
            if (string.IsNullOrWhiteSpace(request.CurrentPassword) ||
                !PasswordHelper.VerifyPassword(request.CurrentPassword, user.PasswordHash))
                return ApiResponse<bool>.Fail(ApiErrors.InvalidCredentials());
        }

        user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword);
        user.MustChangePassword = false;
        await _userRepository.UpdateAsync(user);

        return ApiResponse<bool>.Ok(true, ApiMessages.AuthPasswordChanged());
    }

    private LoginResponse IssueTokens(User user, List<string>? rolesOverride = null)
    {
        var roles = rolesOverride ?? user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var accessToken = JwtHelper.GenerateToken(user.Id, user.Email, user.NationalId, roles, _config);
        var refreshToken = JwtHelper.GenerateRefreshToken();
        var refreshDays = int.Parse(_config["Jwt:RefreshTokenExpirationDays"] ?? "7");
        _cache.Set($"{RefreshTokenCachePrefix}{refreshToken}", user.Id, TimeSpan.FromDays(refreshDays));

        return new LoginResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_config["Jwt:AccessTokenExpirationMinutes"] ?? "15")),
            MustChangePassword = user.MustChangePassword,
            User = MapUserInfo(user, roles)
        };
    }

    private static UserInfo MapUserInfo(User user, List<string> roles) => new()
    {
        Id = user.Id,
        FullName = user.FullName,
        Email = user.Email,
        NationalId = user.NationalId,
        AvatarUrl = user.AvatarUrl,
        MustChangePassword = user.MustChangePassword,
        Roles = roles
    };

    public async Task<ApiResponse<bool>> ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email);
        if (user == null || string.IsNullOrWhiteSpace(user.Email))
            return ApiResponse<bool>.Ok(true, ApiMessages.AuthForgotPasswordHint());

        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        _cache.Set($"{PasswordResetCachePrefix}{user.Id}", token, PasswordResetTokenLifetime);

        var frontendBase = (_config["App:FrontendBaseUrl"] ?? "http://localhost:5173").TrimEnd('/');
        var resetLink =
            $"{frontendBase}/reset-password?email={Uri.EscapeDataString(user.Email)}&token={Uri.EscapeDataString(token)}";

        try
        {
            await _emailService.SendPasswordResetEmailAsync(user.Email, resetLink);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send password reset email to {Email}.", user.Email);
        }

        return ApiResponse<bool>.Ok(true, ApiMessages.AuthForgotPasswordHint());
    }

    public async Task<ApiResponse<bool>> ResetPasswordAsync(ResetPasswordRequest request)
    {
        if (request.NewPassword != request.ConfirmPassword)
            return ApiResponse<bool>.Fail(ApiErrors.PasswordConfirmMismatch());

        if (string.IsNullOrWhiteSpace(request.Token))
            return ApiResponse<bool>.Fail(ApiErrors.InvalidResetToken());

        var user = await _userRepository.GetByEmailAsync(request.Email);
        if (user == null)
            return ApiResponse<bool>.Fail(ApiErrors.InvalidResetToken());

        var cacheKey = $"{PasswordResetCachePrefix}{user.Id}";
        if (!_cache.TryGetValue(cacheKey, out string? storedToken) ||
            !string.Equals(storedToken, request.Token, StringComparison.Ordinal))
            return ApiResponse<bool>.Fail(ApiErrors.InvalidResetToken());

        user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword);
        user.MustChangePassword = false;
        await _userRepository.UpdateAsync(user);
        _cache.Remove(cacheKey);

        return ApiResponse<bool>.Ok(true, ApiMessages.AuthResetPassword());
    }

    public async Task<ApiResponse<UserDto>> GetMeAsync(Guid userId)
    {
        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.NotFound("user"));

        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user));
    }

    public async Task<ApiResponse<UserDto>> UpdateMeAsync(Guid userId, UpdateUserRequest request)
    {
        var user = await _userRepository.GetWithRolesAsync(userId);
        if (user == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.NotFound("user"));

        if (!string.IsNullOrWhiteSpace(request.FullName))
            user.FullName = request.FullName.Trim();

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            var email = request.Email.Trim();
            if (!string.Equals(user.Email, email, StringComparison.OrdinalIgnoreCase))
            {
                var existing = await _userRepository.GetByEmailAsync(email);
                if (existing != null && existing.Id != userId)
                    return ApiResponse<UserDto>.Fail(ApiErrors.EmailAlreadyUsed());
                user.Email = email;
            }
        }

        if (request.AvatarUrl != null)
            user.AvatarUrl = request.AvatarUrl;
        if (request.Phone != null)
            user.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
        if (!string.IsNullOrWhiteSpace(request.PreferredLanguage))
            user.PreferredLanguage = request.PreferredLanguage;
        if (!string.IsNullOrWhiteSpace(request.PreferredTheme))
            user.PreferredTheme = request.PreferredTheme;

        await _userRepository.UpdateAsync(user);
        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user), ApiMessages.Updated());
    }
}

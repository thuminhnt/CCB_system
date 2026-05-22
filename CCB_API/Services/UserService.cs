using AutoMapper;
using CCB_API.DTOs.Common;
using CCB_API.Helpers;
using CCB_API.DTOs.Users;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IMapper _mapper;
    private readonly Data.AppDbContext _context;

    public UserService(IUserRepository userRepository, IMapper mapper, Data.AppDbContext context)
    {
        _userRepository = userRepository;
        _mapper = mapper;
        _context = context;
    }

    public async Task<ApiResponse<PaginatedResponse<UserDto>>> GetAllAsync(int page, int pageSize, string? search, bool? isActive = null)
    {
        var users = await _userRepository.SearchAsync(search, page, pageSize, isActive);
        var total = await _userRepository.CountAsync(search, isActive);

        var result = new PaginatedResponse<UserDto>
        {
            Data = _mapper.Map<List<UserDto>>(users),
            Total = total,
            Page = page,
            PageSize = pageSize
        };

        return ApiResponse<PaginatedResponse<UserDto>>.Ok(result);
    }

    public async Task<ApiResponse<UserDto>> GetByIdAsync(Guid id)
    {
        var user = await _userRepository.GetWithRolesAsync(id);
        if (user == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.NotFound("user"));

        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user));
    }

    public async Task<ApiResponse<UserDto>> CreateAsync(CreateUserRequest request)
    {
        var existingUser = await _userRepository.GetByEmailAsync(request.Email);
        if (existingUser != null)
            return ApiResponse<UserDto>.Fail(ApiErrors.EmailAlreadyUsed());

        var roleName = request.Role.Trim().ToLowerInvariant();
        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
        if (role == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.ValidationFailed());

        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim(),
            PasswordHash = PasswordHelper.HashPassword(request.Password),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _userRepository.CreateAsync(user);
        _context.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
        await _context.SaveChangesAsync();

        var created = await _userRepository.GetWithRolesAsync(user.Id);
        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(created!), ApiMessages.UserCreated());
    }

    public async Task<ApiResponse<UserDto>> UpdateRolesAsync(Guid id, UpdateUserRoleRequest request)
    {
        var user = await _userRepository.GetWithRolesAsync(id);
        if (user == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.NotFound("user"));

        // Remove old roles
        _context.UserRoles.RemoveRange(user.UserRoles);

        // Assign new roles
        foreach (var roleName in request.Roles)
        {
            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
            if (role != null)
            {
                _context.UserRoles.Add(new UserRole { UserId = id, RoleId = role.Id });
            }
        }

        await _context.SaveChangesAsync();

        user = await _userRepository.GetWithRolesAsync(id);
        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user!), ApiMessages.UserRolesUpdated());
    }

    public async Task<ApiResponse<UserDto>> UpdateStatusAsync(Guid id, UpdateUserStatusRequest request)
    {
        var user = await _userRepository.GetWithRolesAsync(id);
        if (user == null)
            return ApiResponse<UserDto>.Fail(ApiErrors.NotFound("user"));

        user.IsActive = request.IsActive;
        await _userRepository.UpdateAsync(user);

        var success = request.IsActive ? ApiMessages.UserActivated() : ApiMessages.UserDeactivated();
        return ApiResponse<UserDto>.Ok(_mapper.Map<UserDto>(user), success);
    }
}

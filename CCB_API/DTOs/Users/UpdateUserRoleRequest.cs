namespace CCB_API.DTOs.Users;

public class UpdateUserRoleRequest
{
    public List<string> Roles { get; set; } = [];
}

public class UpdateUserStatusRequest
{
    public bool IsActive { get; set; }
}

public class UpdateUserRequest
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string? Phone { get; set; }
    public string? PreferredLanguage { get; set; }
    public string? PreferredTheme { get; set; }
    public bool IsActive { get; set; }
}

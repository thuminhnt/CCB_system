namespace CCB_API.DTOs.Users;

public class UserDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? NationalId { get; set; }
    public string? Phone { get; set; }
    public bool MustChangePassword { get; set; }
    public string VerificationStatus { get; set; } = "none";
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; }
    public string PreferredLanguage { get; set; } = "vi";
    public string PreferredTheme { get; set; } = "system";
    public List<string> Roles { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

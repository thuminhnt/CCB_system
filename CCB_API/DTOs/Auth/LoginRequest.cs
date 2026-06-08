namespace CCB_API.DTOs.Auth;

public class LoginRequest
{
    /// <summary>Email or national ID (CCCD/CMND).</summary>
    public string Account { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

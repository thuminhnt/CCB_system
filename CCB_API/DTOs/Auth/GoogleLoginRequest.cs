using System.ComponentModel.DataAnnotations;

namespace CCB_API.DTOs.Auth;

public class GoogleLoginRequest
{
    [Required]
    public string TokenId { get; set; } = string.Empty;
}

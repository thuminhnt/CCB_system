namespace CCB_API.DTOs.VeteranVerification;

public class SubmitVeteranVerificationRequest
{
    public string ImageUrl { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public int? BirthYear { get; set; }
    public string? Hometown { get; set; }
    public string? NationalId { get; set; }
    public string? AiRawJson { get; set; }
}

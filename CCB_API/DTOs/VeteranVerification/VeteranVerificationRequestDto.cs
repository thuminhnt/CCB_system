namespace CCB_API.DTOs.VeteranVerification;

public class VeteranVerificationRequestDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid VeteranId { get; set; }
    public string UserFullName { get; set; } = string.Empty;
    public string? UserEmail { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? NationalId { get; set; }
    public string ExtractedFullName { get; set; } = string.Empty;
    public int? ExtractedBirthYear { get; set; }
    public string? ExtractedHometown { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? RejectReason { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }
}

public class VeteranVerificationStatusDto
{
    public string VerificationStatus { get; set; } = "none";
    public VeteranVerificationRequestDto? LatestRequest { get; set; }
}

using CCB_API.Constants;

namespace CCB_API.Models;

public class VeteranVerificationRequest
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid VeteranId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? NationalId { get; set; }
    public string ExtractedFullName { get; set; } = string.Empty;
    public int? ExtractedBirthYear { get; set; }
    public string? ExtractedHometown { get; set; }
    public string? AiRawJson { get; set; }
    public string Status { get; set; } = VeteranVerificationRequestStatus.Pending;
    public string? RejectReason { get; set; }
    public Guid? ReviewedBy { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }

    public User User { get; set; } = null!;
    public Veteran Veteran { get; set; } = null!;
    public User? Reviewer { get; set; }
}

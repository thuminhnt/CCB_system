namespace CCB_API.DTOs.VeteranVerification;

public class IdCardExtractResultDto
{
    public string? FullName { get; set; }
    public int? BirthYear { get; set; }
    public string? Hometown { get; set; }
    public string? NationalId { get; set; }
    public string? Gender { get; set; }
    public string? Nationality { get; set; }
    public string Confidence { get; set; } = "low";
}

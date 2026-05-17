namespace CCB_API.DTOs.Veterans;

public class CreateVeteranRequest
{
    public Guid? UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int? BirthYear { get; set; }
    public int? DeathYear { get; set; }
    public string? Hometown { get; set; }
    public string? Achievements { get; set; }
    public string Status { get; set; } = "active";
}

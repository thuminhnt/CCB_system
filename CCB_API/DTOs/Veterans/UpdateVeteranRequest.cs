namespace CCB_API.DTOs.Veterans;

public class UpdateVeteranRequest
{
    public string? FullName { get; set; }
    public int? BirthYear { get; set; }
    public int? DeathYear { get; set; }
    public string? Hometown { get; set; }
    public string? Achievements { get; set; }
    public string? Status { get; set; }
}

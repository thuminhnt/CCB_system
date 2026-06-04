namespace CCB_API.Models;

public class MilitaryUnit
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Code { get; set; }
    public string? Description { get; set; }
    public Guid? RegionId { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation
    public Region? Region { get; set; }
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
}

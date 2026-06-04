namespace CCB_API.Models;

public class Region
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // province|district|battlefield
    public string? Coordinates { get; set; }
    public Guid? ParentId { get; set; }

    // Navigation
    public Region? Parent { get; set; }
    public ICollection<Region> Children { get; set; } = [];
    public ICollection<ServiceHistory> ServiceHistories { get; set; } = [];
    public ICollection<CommunityEvent> CommunityEvents { get; set; } = [];
    public ICollection<HistoricalEvent> HistoricalEvents { get; set; } = [];
    public ICollection<MilitaryUnit> MilitaryUnits { get; set; } = [];
}

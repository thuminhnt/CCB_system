namespace CCB_API.Models;

public class VeteranConnection
{
    public Guid Id { get; set; }
    public Guid VeteranId1 { get; set; }
    public Guid VeteranId2 { get; set; }
    public string ConnectionType { get; set; } = string.Empty; // unit|region|period
    public string Status { get; set; } = "pending"; // pending|accepted|rejected
    public DateTime CreatedAt { get; set; }

    // Navigation
    public Veteran Veteran1 { get; set; } = null!;
    public Veteran Veteran2 { get; set; } = null!;
}

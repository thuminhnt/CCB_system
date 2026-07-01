namespace CCB_API.Models;

public class EventRegistration
{
    public Guid Id { get; set; }
    public Guid EventId { get; set; }
    public Guid UserId { get; set; }
    public Guid? VeteranId { get; set; }
    public string Status { get; set; } = "registered"; // registered|attended|cancelled
    public DateTime RegisteredAt { get; set; }

    // Navigation
    public CommunityEvent Event { get; set; } = null!;
    public User User { get; set; } = null!;
    public Veteran? Veteran { get; set; }
}

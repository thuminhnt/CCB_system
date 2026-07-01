using CCB_API.Constants;

namespace CCB_API.Models;

public class CommunityEvent
{
    public Guid Id { get; set; }
    public Guid CreatedBy { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string EventType { get; set; } = string.Empty; // meeting|commemoration|conference|social
    public string? Location { get; set; }
    public Guid? RegionId { get; set; }
    public DateTime EventDate { get; set; }
    public int? MaxParticipants { get; set; }
    public string RegistrationAudience { get; set; } = CommunityEventRegistrationAudience.VeteranOnly; // veteran_only|open
    public string Status { get; set; } = "upcoming"; // upcoming|ongoing|completed|cancelled
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; } // soft delete

    // Navigation
    public User Creator { get; set; } = null!;
    public Region? Region { get; set; }
    public ICollection<EventRegistration> EventRegistrations { get; set; } = [];
    public ICollection<Article> Articles { get; set; } = [];
}

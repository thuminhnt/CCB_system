namespace CCB_API.DTOs.CommunityEvents;

public class CommunityEventDto
{
    public Guid Id { get; set; }
    public Guid CreatedBy { get; set; }
    public string CreatorName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string? Location { get; set; }
    public Guid? RegionId { get; set; }
    public string? RegionName { get; set; }
    public DateTime EventDate { get; set; }
    public int? MaxParticipants { get; set; }
    public string RegistrationAudience { get; set; } = string.Empty;
    public int CurrentParticipants { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

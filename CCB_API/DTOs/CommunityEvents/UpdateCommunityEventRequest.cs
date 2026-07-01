namespace CCB_API.DTOs.CommunityEvents;

public class UpdateCommunityEventRequest
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public string? EventType { get; set; }
    public string? Location { get; set; }
    public Guid? RegionId { get; set; }
    public DateTime? EventDate { get; set; }
    public int? MaxParticipants { get; set; }
    public string? RegistrationAudience { get; set; }
    public string? Status { get; set; }
}

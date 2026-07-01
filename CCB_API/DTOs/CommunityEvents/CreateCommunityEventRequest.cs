namespace CCB_API.DTOs.CommunityEvents;

using CCB_API.Constants;

public class CreateCommunityEventRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string EventType { get; set; } = string.Empty;
    public string? Location { get; set; }
    public Guid? RegionId { get; set; }
    public DateTime EventDate { get; set; }
    public int? MaxParticipants { get; set; }
    public string RegistrationAudience { get; set; } = CommunityEventRegistrationAudience.VeteranOnly;
}

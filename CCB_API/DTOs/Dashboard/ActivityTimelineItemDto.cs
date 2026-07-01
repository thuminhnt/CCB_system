namespace CCB_API.DTOs.Dashboard;

public class ActivityTimelineItemDto
{
    public Guid Id { get; set; }
    public Guid? VeteranId { get; set; }
    public string VeteranName { get; set; } = string.Empty;
    public Guid EventId { get; set; }
    public string EventTitle { get; set; } = string.Empty;
    public string? EventLocation { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime RegisteredAt { get; set; }
    public DateTime EventDate { get; set; }
}

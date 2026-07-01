using CCB_API.DTOs.Common;
using CCB_API.DTOs.CommunityEvents;

namespace CCB_API.Services.Interfaces;

public interface ICommunityEventService
{
    Task<ApiResponse<PaginatedResponse<CommunityEventDto>>> GetAllAsync(int page, int pageSize, string? type, string? status, Guid? regionId);
    Task<ApiResponse<CommunityEventDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<CommunityEventDto>> CreateAsync(CreateCommunityEventRequest request, Guid createdBy);
    Task<ApiResponse<CommunityEventDto>> UpdateAsync(Guid id, UpdateCommunityEventRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
    Task<ApiResponse<bool>> RegisterAsync(Guid eventId, Guid currentUserId, bool isAdmin, Guid? requestedVeteranId);
    Task<ApiResponse<bool>> CancelRegistrationAsync(Guid eventId, Guid currentUserId, bool isAdmin, Guid? requestedVeteranId);
    Task<ApiResponse<bool>> GetMyRegistrationStatusAsync(Guid eventId, Guid currentUserId);
    Task<ApiResponse<List<EventRegistrationDto>>> GetRegistrationsAsync(Guid eventId);
    Task<ApiResponse<PaginatedResponse<EventRegistrationDto>>> SearchRegistrationsAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? status,
        string? search);
    Task<ApiResponse<List<VeteranParticipationDto>>> GetVeteranParticipationAsync(Guid veteranId);
    Task<ApiResponse<bool>> UpdateRegistrationStatusAsync(Guid registrationId, string status);
}

public class EventRegistrationDto
{
    public Guid Id { get; set; }
    public Guid EventId { get; set; }
    public Guid UserId { get; set; }
    public Guid? VeteranId { get; set; }
    public string VeteranName { get; set; } = string.Empty;
    public string EventTitle { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime RegisteredAt { get; set; }
}

public class VeteranParticipationDto
{
    public Guid Id { get; set; }
    public Guid EventId { get; set; }
    public string EventTitle { get; set; } = string.Empty;
    public string EventType { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public string? Location { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime RegisteredAt { get; set; }
}

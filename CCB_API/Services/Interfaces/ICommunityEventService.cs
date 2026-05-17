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
    Task<ApiResponse<bool>> RegisterAsync(Guid eventId, Guid veteranId);
    Task<ApiResponse<List<EventRegistrationDto>>> GetRegistrationsAsync(Guid eventId);
    Task<ApiResponse<bool>> UpdateRegistrationStatusAsync(Guid registrationId, string status);
}

public class EventRegistrationDto
{
    public Guid Id { get; set; }
    public Guid EventId { get; set; }
    public Guid VeteranId { get; set; }
    public string VeteranName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime RegisteredAt { get; set; }
}

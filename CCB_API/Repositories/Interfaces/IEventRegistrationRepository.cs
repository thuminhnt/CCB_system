using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IEventRegistrationRepository : IGenericRepository<EventRegistration>
{
    Task<bool> IsAlreadyRegisteredAsync(Guid eventId, Guid userId);

    /// <summary>
    /// True when the user already has an active (non-cancelled) registration for a
    /// different, non-deleted event that starts at the exact same date/time.
    /// </summary>
    Task<bool> HasActiveRegistrationAtAsync(Guid userId, DateTime eventDate, Guid excludeEventId);

    Task<EventRegistration?> GetByEventAndUserAsync(Guid eventId, Guid userId);
    Task<EventRegistration?> GetByEventAndVeteranAsync(Guid eventId, Guid veteranId);
    Task<List<EventRegistration>> GetByEventIdAsync(Guid eventId);
    Task<List<EventRegistration>> GetByVeteranIdAsync(Guid veteranId);
    Task<(List<EventRegistration> Items, int Total)> SearchAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? status,
        string? search);
}

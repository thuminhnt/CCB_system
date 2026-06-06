using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IEventRegistrationRepository : IGenericRepository<EventRegistration>
{
    Task<bool> IsAlreadyRegisteredAsync(Guid eventId, Guid veteranId);
    Task<EventRegistration?> GetByEventAndVeteranAsync(Guid eventId, Guid veteranId);
    Task<List<EventRegistration>> GetByEventIdAsync(Guid eventId);
    Task<List<EventRegistration>> GetByVeteranIdAsync(Guid veteranId);
}

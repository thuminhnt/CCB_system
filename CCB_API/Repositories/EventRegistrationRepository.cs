using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class EventRegistrationRepository : GenericRepository<EventRegistration>, IEventRegistrationRepository
{
    public EventRegistrationRepository(AppDbContext context) : base(context) { }

    public async Task<bool> IsAlreadyRegisteredAsync(Guid eventId, Guid veteranId)
    {
        return await _dbSet.AnyAsync(er =>
            er.EventId == eventId && er.VeteranId == veteranId && er.Status != "cancelled");
    }

    public async Task<EventRegistration?> GetByEventAndVeteranAsync(Guid eventId, Guid veteranId)
    {
        return await _dbSet.FirstOrDefaultAsync(er => er.EventId == eventId && er.VeteranId == veteranId);
    }

    public async Task<List<EventRegistration>> GetByEventIdAsync(Guid eventId)
    {
        return await _dbSet
            .Include(er => er.Veteran)
            .Where(er => er.EventId == eventId)
            .OrderByDescending(er => er.RegisteredAt)
            .ToListAsync();
    }

    public async Task<List<EventRegistration>> GetByVeteranIdAsync(Guid veteranId)
    {
        return await _dbSet
            .Include(er => er.Event)
            .Where(er => er.VeteranId == veteranId)
            .OrderByDescending(er => er.RegisteredAt)
            .ToListAsync();
    }
}

using CCB_API.Data;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class EventRegistrationRepository : GenericRepository<EventRegistration>, IEventRegistrationRepository
{
    public EventRegistrationRepository(AppDbContext context) : base(context) { }

    public async Task<bool> IsAlreadyRegisteredAsync(Guid eventId, Guid userId)
    {
        return await _dbSet.AnyAsync(er =>
            er.EventId == eventId && er.UserId == userId && er.Status != "cancelled");
    }

    public async Task<bool> HasActiveRegistrationAtAsync(Guid userId, DateTime eventDate, Guid excludeEventId)
    {
        return await _dbSet.AnyAsync(er =>
            er.UserId == userId
            && er.EventId != excludeEventId
            && er.Status != "cancelled"
            && er.Event.DeletedAt == null
            && er.Event.EventDate == eventDate);
    }

    public async Task<EventRegistration?> GetByEventAndUserAsync(Guid eventId, Guid userId)
    {
        return await _dbSet.FirstOrDefaultAsync(er => er.EventId == eventId && er.UserId == userId);
    }

    public async Task<EventRegistration?> GetByEventAndVeteranAsync(Guid eventId, Guid veteranId)
    {
        return await _dbSet.FirstOrDefaultAsync(er => er.EventId == eventId && er.VeteranId == veteranId);
    }

    public async Task<List<EventRegistration>> GetByEventIdAsync(Guid eventId)
    {
        return await _dbSet
            .Include(er => er.Veteran)
            .Include(er => er.User)
            .Include(er => er.Event)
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

    public async Task<(List<EventRegistration> Items, int Total)> SearchAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? status,
        string? search)
    {
        var query = _dbSet
            .Include(er => er.Veteran)
            .Include(er => er.User)
            .Include(er => er.Event)
            .AsQueryable();

        if (eventId.HasValue)
            query = query.Where(er => er.EventId == eventId.Value);

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(er => er.Status == status);

        if (SearchQueryHelper.HasTerm(search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(search!));
            query = query.Where(er =>
                EF.Functions.ILike(er.User.FullName, pattern) ||
                (er.Veteran != null && EF.Functions.ILike(er.Veteran.FullName, pattern)) ||
                EF.Functions.ILike(er.Event.Title, pattern));
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(er => er.RegisteredAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}

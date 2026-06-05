using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class HistoricalEventRepository : GenericRepository<HistoricalEvent>, IHistoricalEventRepository
{
    public HistoricalEventRepository(AppDbContext context) : base(context) { }

    public async Task<HistoricalEvent?> GetBySlugAsync(string slug)
    {
        return await _dbSet
            .Include(he => he.Period)
            .Include(he => he.Region)
            .Include(he => he.HistoricalEventTags).ThenInclude(t => t.Tag)
            .Include(he => he.HistoricalFigures)
            .FirstOrDefaultAsync(he => he.Slug == slug);
    }

    public async Task<List<HistoricalEvent>> GetRelatedAsync(Guid id)
    {
        var tagIds = await _context.HistoricalEventTags
            .Where(het => het.HistoricalEventId == id)
            .Select(het => het.TagId)
            .ToListAsync();

        if (!tagIds.Any()) return [];

        return await _dbSet
            .Where(he => he.Id != id &&
                         he.HistoricalEventTags.Any(het => tagIds.Contains(het.TagId)))
            .Take(5)
            .ToListAsync();
    }

    public async Task<HistoricalEvent?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(he => he.Period)
            .Include(he => he.Region)
            .Include(he => he.HistoricalEventTags).ThenInclude(t => t.Tag)
            .Include(he => he.HistoricalFigures)
            .FirstOrDefaultAsync(he => he.Id == id);
    }

    public async Task<List<HistoricalEvent>> GetTimelineAsync(Guid? periodId)
    {
        var query = _dbSet
            .Include(he => he.Period)
            .Include(he => he.Region)
            .Where(he => he.Status == "published");

        if (periodId.HasValue)
            query = query.Where(he => he.PeriodId == periodId);

        return await query
            .OrderBy(he => he.YearStart)
            .ThenBy(he => he.YearEnd)
            .ToListAsync();
    }
}

using CCB_API.Data;
using CCB_API.Helpers;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class HistoricalFigureRepository : GenericRepository<HistoricalFigure>, IHistoricalFigureRepository
{
    public HistoricalFigureRepository(AppDbContext context) : base(context) { }

    public async Task<List<HistoricalFigure>> GetByEventIdAsync(Guid eventId)
    {
        return await _dbSet
            .Include(hf => hf.Veteran)
            .Where(hf => hf.HistoricalEventId == eventId)
            .OrderBy(hf => hf.Name)
            .ToListAsync();
    }

    public async Task<List<HistoricalFigure>> GetByVeteranIdAsync(Guid veteranId)
    {
        return await _dbSet
            .Include(hf => hf.HistoricalEvent)
            .Where(hf =>
                hf.VeteranId == veteranId &&
                hf.HistoricalEvent.Status == "published")
            .OrderBy(hf => hf.HistoricalEvent.YearStart)
            .ThenBy(hf => hf.Name)
            .ToListAsync();
    }

    public async Task<(List<HistoricalFigure> Items, int Total)> SearchAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? search)
    {
        var query = _dbSet
            .Include(hf => hf.Veteran)
            .Include(hf => hf.HistoricalEvent)
            .AsQueryable();

        if (eventId.HasValue)
            query = query.Where(hf => hf.HistoricalEventId == eventId.Value);

        if (SearchQueryHelper.HasTerm(search))
        {
            var pattern = SearchQueryHelper.ToContainsPattern(SearchQueryHelper.NormalizeTerm(search!));
            query = query.Where(hf =>
                EF.Functions.ILike(hf.Name, pattern)
                || (hf.RoleInEvent != null && EF.Functions.ILike(hf.RoleInEvent, pattern))
                || EF.Functions.ILike(hf.HistoricalEvent.Title, pattern));
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(hf => hf.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}

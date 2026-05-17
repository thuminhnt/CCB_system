using CCB_API.Data;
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
}

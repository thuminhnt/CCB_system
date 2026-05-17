using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IHistoricalFigureRepository : IGenericRepository<HistoricalFigure>
{
    Task<List<HistoricalFigure>> GetByEventIdAsync(Guid eventId);
}

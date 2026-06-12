using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IHistoricalFigureRepository : IGenericRepository<HistoricalFigure>
{
    Task<List<HistoricalFigure>> GetByEventIdAsync(Guid eventId);
    Task<List<HistoricalFigure>> GetByVeteranIdAsync(Guid veteranId);
    Task<(List<HistoricalFigure> Items, int Total)> SearchAsync(
        int page,
        int pageSize,
        Guid? eventId,
        string? search);
}

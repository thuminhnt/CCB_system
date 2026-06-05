using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IHistoricalEventRepository : IGenericRepository<HistoricalEvent>
{
    Task<HistoricalEvent?> GetBySlugAsync(string slug);
    Task<List<HistoricalEvent>> GetRelatedAsync(Guid id);
    Task<HistoricalEvent?> GetWithDetailsAsync(Guid id);
    Task<List<HistoricalEvent>> GetTimelineAsync(Guid? periodId);
}

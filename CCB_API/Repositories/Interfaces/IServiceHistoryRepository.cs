using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IServiceHistoryRepository : IGenericRepository<ServiceHistory>
{
    Task<List<ServiceHistory>> GetByVeteranIdAsync(Guid veteranId);
}

using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IVeteranConnectionRepository : IGenericRepository<VeteranConnection>
{
    Task<bool> ConnectionExistsAsync(Guid veteranId1, Guid veteranId2);
    Task<List<VeteranConnection>> GetByVeteranIdAsync(Guid veteranId, string? status);
}

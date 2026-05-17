using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IRegionRepository : IGenericRepository<Region>
{
    Task<List<Region>> GetWithChildrenAsync();
}

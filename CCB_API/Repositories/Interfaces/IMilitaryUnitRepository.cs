using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IMilitaryUnitRepository : IGenericRepository<MilitaryUnit>
{
    Task<List<MilitaryUnit>> GetAllWithRegionAsync();
}

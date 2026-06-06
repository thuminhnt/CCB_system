using CCB_API.DTOs.Common;
using CCB_API.DTOs.Veterans;
using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IVeteranRepository : IGenericRepository<Veteran>
{
    Task<PaginatedResponse<Veteran>> SearchAsync(VeteranSearchRequest request);
    Task<List<Veteran>> GetSuggestionsAsync(Guid veteranId);
    Task<List<Veteran>> GetForMapAsync();
    Task<Veteran?> GetWithDetailsAsync(Guid id);
    Task<Veteran?> GetByUserIdAsync(Guid userId);
    Task<int> BackfillMissingProfilesAsync();
}

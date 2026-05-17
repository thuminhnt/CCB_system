using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface ICommunityEventRepository : IGenericRepository<CommunityEvent>
{
    Task<CommunityEvent?> GetWithDetailsAsync(Guid id);
}

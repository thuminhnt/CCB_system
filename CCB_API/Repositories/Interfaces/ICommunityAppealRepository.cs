using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface ICommunityAppealRepository : IGenericRepository<CommunityAppeal>
{
    Task<CommunityAppeal?> GetBySlugAsync(string slug);
    Task<CommunityAppeal?> GetWithDetailsAsync(Guid id);
}

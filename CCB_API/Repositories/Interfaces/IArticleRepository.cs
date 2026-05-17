using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IArticleRepository : IGenericRepository<Article>
{
    Task<Article?> GetBySlugAsync(string slug);
    Task<List<Article>> GetRelatedAsync(Guid id);
    Task<Article?> GetWithDetailsAsync(Guid id);
}
